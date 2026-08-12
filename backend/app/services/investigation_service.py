import json
import re
from typing import Dict, Any, List, Optional

from sqlalchemy import text

from google import genai

from app.core.config import settings
from app.core.database import db_manager
from app.services.schema_service import schema_service
from app.core.security import validate_readonly_sql, enforce_query_limit


class InvestigationService:

    MODEL = "gemini-3.5-flash"

    @staticmethod
    def _get_gemini_client():
        if not settings.LLM_API_KEY:
            raise ValueError("Gemini API key is not configured.")

        return genai.Client(api_key=settings.LLM_API_KEY)

    @staticmethod
    def _build_schema_context(schema: Dict[str, Any]) -> str:
        """
        Converts the dynamically discovered database schema into
        a compact format that Gemini can understand.
        """

        schema_lines = []

        for table in schema.get("tables", []):
            table_name = table.get("name", "unknown")

            columns = []

            for column in table.get("columns", []):
                column_name = column.get("name", "unknown")
                column_type = column.get("type", "unknown")
                semantic_type = column.get("semantic_type", "UNKNOWN")

                primary_key = column.get("primary_key", False)

                column_info = (
                    f"{column_name} "
                    f"(type={column_type}, "
                    f"semantic_type={semantic_type}, "
                    f"primary_key={primary_key})"
                )

                columns.append(column_info)

            relationships = []

            for relationship in table.get("relationships", []):
                relationships.append(
                    f"{relationship.get('from_columns', [])} "
                    f"-> {relationship.get('to_table')} "
                    f"{relationship.get('to_columns', [])}"
                )

            schema_lines.append(
                f"TABLE: {table_name}\n"
                f"  COLUMNS: {', '.join(columns)}\n"
                f"  RELATIONSHIPS: {', '.join(relationships) if relationships else 'None'}"
            )

        return "\n\n".join(schema_lines)

    @staticmethod
    def _clean_sql(sql: str) -> str:
        """
        Removes markdown formatting and surrounding whitespace.
        """

        if not sql:
            return ""

        sql = sql.strip()

        sql = re.sub(r"```sql", "", sql, flags=re.IGNORECASE)
        sql = re.sub(r"```", "", sql)

        return sql.strip()

    @staticmethod
    def _extract_json(text_response: str) -> Optional[Dict[str, Any]]:
        """
        Attempts to extract JSON from Gemini's response.
        """

        if not text_response:
            return None

        cleaned = text_response.strip()

        cleaned = re.sub(r"```json", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"```", "", cleaned).strip()

        try:
            return json.loads(cleaned)
        except json.JSONDecodeError:
            pass

        # Try extracting the first JSON object.
        match = re.search(r"\{.*\}", cleaned, flags=re.DOTALL)

        if match:
            try:
                return json.loads(match.group(0))
            except json.JSONDecodeError:
                return None

        return None

    @staticmethod
    def _generate_investigation_plan(
        question: str,
        schema_context: str
    ) -> Dict[str, Any]:

        client = InvestigationService._get_gemini_client()

        prompt = f"""
You are the Investigation Agent inside DataNova, an AI database
intelligence platform.

Your job is to investigate ANY natural-language question about the
connected database.

You have the user's question and the complete database schema.

IMPORTANT RULES:

1. You must use ONLY tables and columns that actually exist in the schema.
2. Never invent table names.
3. Never invent column names.
4. You may use relationships shown in the schema.
5. Generate SQLite-compatible SQL.
6. Every SQL query MUST be read-only.
7. Only SELECT or WITH queries are allowed.
8. Never generate INSERT, UPDATE, DELETE, DROP, ALTER, CREATE,
   TRUNCATE, PRAGMA, ATTACH, DETACH, or other write/admin statements.
9. Generate multiple queries when multiple pieces of evidence are
   required.
10. Do not assume the question is about sales, customers, orders,
    revenue, or products.
11. Investigate whatever the user asks about.
12. If the question is vague, explore the most relevant dimensions
    of the available database.
13. Prefer queries that produce measurable evidence.
14. Keep the number of investigation queries between 1 and 5.
15. Do not answer the question yet. First create an investigation plan.

USER QUESTION:
{question}

DATABASE SCHEMA:
{schema_context}

Return ONLY valid JSON in exactly this structure:

{{
    "investigation_goal": "short description",
    "hypotheses": [
        "possible explanation or thing to investigate"
    ],
    "queries": [
        {{
            "purpose": "what this query is trying to discover",
            "sql": "SELECT ..."
        }}
    ]
}}
"""

        response = client.models.generate_content(
            model=InvestigationService.MODEL,
            contents=prompt
        )

        result = InvestigationService._extract_json(response.text)

        if not result:
            raise ValueError(
                "Gemini returned an invalid investigation plan."
            )

        if not isinstance(result.get("queries"), list):
            result["queries"] = []

        return result

    @staticmethod
    def _execute_queries(
        queries: List[Dict[str, Any]]
    ) -> tuple[List[str], List[Dict[str, Any]], List[str]]:

        engine = db_manager.get_engine()

        executed_queries = []
        query_results = []
        security_errors = []

        with engine.connect() as conn:

            for query_info in queries[:5]:

                if not isinstance(query_info, dict):
                    continue

                sql = InvestigationService._clean_sql(
                    query_info.get("sql", "")
                )

                purpose = query_info.get(
                    "purpose",
                    "Investigation query"
                )

                if not sql:
                    continue

                # --------------------------------------------------
                # SECURITY CHECK
                # --------------------------------------------------

                is_valid, error_message = validate_readonly_sql(sql)

                if not is_valid:
                    security_errors.append(
                        f"Blocked query ({purpose}): {error_message}"
                    )
                    continue

                # --------------------------------------------------
                # LIMIT QUERY
                # --------------------------------------------------

                safe_sql = enforce_query_limit(
                    sql,
                    default_limit=100
                )

                try:

                    result = conn.execute(text(safe_sql))

                    rows = result.fetchall()
                    keys = list(result.keys())

                    data = []

                    for row in rows:
                        data.append(
                            dict(zip(keys, row))
                        )

                    executed_queries.append(safe_sql)

                    query_results.append(
                        {
                            "purpose": purpose,
                            "sql": safe_sql,
                            "row_count": len(data),
                            "data": data[:100]
                        }
                    )

                except Exception as exc:

                    query_results.append(
                        {
                            "purpose": purpose,
                            "sql": safe_sql,
                            "row_count": 0,
                            "data": [],
                            "error": str(exc)
                        }
                    )

        return (
            executed_queries,
            query_results,
            security_errors
        )

    @staticmethod
    def _synthesize_investigation(
        question: str,
        schema_context: str,
        investigation_plan: Dict[str, Any],
        query_results: List[Dict[str, Any]]
    ) -> Dict[str, Any]:

        client = InvestigationService._get_gemini_client()

        evidence_context = json.dumps(
            query_results,
            default=str,
            indent=2
        )

        plan_context = json.dumps(
            investigation_plan,
            default=str,
            indent=2
        )

        prompt = f"""
You are the senior data investigator inside DataNova.

The user asked:

{question}

DATABASE SCHEMA:
{schema_context}

INVESTIGATION PLAN:
{plan_context}

ACTUAL SQL RESULTS:
{evidence_context}

Your job is now to analyze the ACTUAL results.

IMPORTANT:

1. Do NOT invent facts.
2. Do NOT invent percentages.
3. Do NOT invent causes.
4. Do NOT claim something happened unless the query results
   provide evidence for it.
5. If the evidence is insufficient, explicitly say so.
6. Distinguish observed facts from hypotheses.
7. Use the actual database values.
8. Identify patterns, anomalies, correlations, changes,
   concentrations, outliers, or possible causes when supported.
9. The investigation can concern ANY subject in the schema.
10. Do not assume this is a sales investigation.
11. Keep the answer concise but useful.
12. Confidence must be one of:
    "High", "Medium", or "Low".

Return ONLY valid JSON:

{{
    "finding": "main finding based strictly on the evidence",
    "primary_cause": "best-supported cause, or say that no clear cause was established",
    "contributing_factors": [
        "factor supported by evidence"
    ],
    "confidence": "High",
    "evidence": [
        "specific evidence from the query results"
    ]
}}
"""

        response = client.models.generate_content(
            model=InvestigationService.MODEL,
            contents=prompt
        )

        result = InvestigationService._extract_json(response.text)

        if not result:
            return {
                "finding": "The investigation completed, but Gemini did not return a structured conclusion.",
                "primary_cause": "No reliable cause could be established.",
                "contributing_factors": [],
                "confidence": "Low",
                "evidence": []
            }

        return {
            "finding": result.get(
                "finding",
                "No clear finding was established."
            ),
            "primary_cause": result.get(
                "primary_cause",
                "No clear primary cause was established."
            ),
            "contributing_factors": result.get(
                "contributing_factors",
                []
            ),
            "confidence": result.get(
                "confidence",
                "Low"
            ),
            "evidence": result.get(
                "evidence",
                []
            )
        }

    @staticmethod
    def run_investigation(
        question: str,
        table_context: str = None
    ) -> Dict[str, Any]:

        question = (question or "").strip()

        if not question:
            return {
                "status": "error",
                "question": "",
                "finding": "No investigation question was provided.",
                "primary_cause": "Unknown",
                "contributing_factors": [],
                "confidence": "Low",
                "steps": [],
                "evidence": [],
                "executed_queries": [],
                "tables_analyzed": []
            }

        # ----------------------------------------------------------
        # STEP 1 — LOAD DATABASE SCHEMA
        # ----------------------------------------------------------

        schema = schema_service.get_database_schema()

        tables = schema.get("tables", [])

        tables_analyzed = [
            table.get("name")
            for table in tables
            if table.get("name")
        ]

        schema_context = InvestigationService._build_schema_context(
            schema
        )

        steps = [
            {
                "step_number": 1,
                "title": "Understanding Investigation Intent",
                "status": "completed",
                "detail": (
                    "Gemini analyzed the user's investigation question "
                    "and determined what should be investigated."
                )
            },
            {
                "step_number": 2,
                "title": "Inspecting Relational Schema",
                "status": "completed",
                "detail": (
                    f"Inspected {len(tables_analyzed)} database tables "
                    "and their available relationships."
                )
            }
        ]

        # ----------------------------------------------------------
        # STEP 2 — GEMINI CREATES INVESTIGATION PLAN
        # ----------------------------------------------------------

        try:

            investigation_plan = (
                InvestigationService._generate_investigation_plan(
                    question,
                    schema_context
                )
            )

        except Exception as exc:

            return {
                "status": "error",
                "question": question,
                "finding": (
                    "The investigation could not be planned by the AI."
                ),
                "primary_cause": str(exc),
                "contributing_factors": [],
                "confidence": "Low",
                "steps": steps,
                "evidence": [
                    "Gemini investigation planning failed."
                ],
                "executed_queries": [],
                "tables_analyzed": tables_analyzed
            }

        steps.append(
            {
                "step_number": 3,
                "title": "Generating Investigation Hypotheses",
                "status": "completed",
                "detail": (
                    f"Generated {len(investigation_plan.get('queries', []))} "
                    "evidence-gathering queries."
                )
            }
        )

        # ----------------------------------------------------------
        # STEP 3 — EXECUTE SAFE INVESTIGATION QUERIES
        # ----------------------------------------------------------

        (
            executed_queries,
            query_results,
            security_errors
        ) = InvestigationService._execute_queries(
            investigation_plan.get("queries", [])
        )

        steps.append(
            {
                "step_number": 4,
                "title": "Executing Evidence Queries",
                "status": "completed",
                "detail": (
                    f"Executed {len(executed_queries)} safe read-only "
                    "queries against the database."
                )
            }
        )

        # ----------------------------------------------------------
        # STEP 4 — GEMINI ANALYZES ACTUAL RESULTS
        # ----------------------------------------------------------

        try:

            synthesis = (
                InvestigationService._synthesize_investigation(
                    question,
                    schema_context,
                    investigation_plan,
                    query_results
                )
            )

        except Exception as exc:

            synthesis = {
                "finding": (
                    "The investigation queries executed successfully, "
                    "but the AI could not synthesize the final finding."
                ),
                "primary_cause": str(exc),
                "contributing_factors": [],
                "confidence": "Low",
                "evidence": []
            }

        steps.append(
            {
                "step_number": 5,
                "title": "Synthesizing Evidence & Root Cause",
                "status": "completed",
                "detail": (
                    "Gemini analyzed the actual query results and "
                    "generated an evidence-grounded investigation."
                )
            }
        )

        # ----------------------------------------------------------
        # BUILD FINAL EVIDENCE
        # ----------------------------------------------------------

        final_evidence = []

        final_evidence.extend(
            synthesis.get("evidence", [])
        )

        for result in query_results:

            purpose = result.get(
                "purpose",
                "Investigation query"
            )

            row_count = result.get(
                "row_count",
                0
            )

            final_evidence.append(
                f"{purpose}: {row_count} result rows."
            )

        final_evidence.extend(
            security_errors
        )

        if not final_evidence:
            final_evidence = [
                "Database schema inspected.",
                "No usable evidence was returned by the investigation queries."
            ]

        return {
            "status": "success",
            "question": question,

            "finding": synthesis.get(
                "finding",
                "No clear finding was established."
            ),

            "primary_cause": synthesis.get(
                "primary_cause",
                "No clear primary cause was established."
            ),

            "contributing_factors": synthesis.get(
                "contributing_factors",
                []
            ),

            "confidence": synthesis.get(
                "confidence",
                "Low"
            ),

            "steps": steps,

            "evidence": final_evidence,

            "executed_queries": executed_queries,

            "tables_analyzed": tables_analyzed,

            "investigation_plan": investigation_plan,

            "query_results": query_results
        }


investigation_service = InvestigationService()
