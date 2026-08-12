import re
from typing import Dict, Any, List, Optional

from sqlalchemy import text
from google import genai

from app.core.config import settings
from app.core.security import validate_readonly_sql, enforce_query_limit
from app.core.database import db_manager
from app.services.schema_service import schema_service
from app.services.investigation_service import investigation_service


class SQLGenerationService:
    """
    DataNova SQL Generation Service

    Responsibilities:
    1. Accept natural-language database questions.
    2. Inspect the active database schema.
    3. Use Gemini to generate safe read-only SQL when available.
    4. Fall back to the dynamic schema engine if Gemini is unavailable.
    5. Validate generated SQL before execution.
    6. Apply query limits.
    7. Execute SQL safely.
    8. Convert database results into human-readable answers.
    9. Generate visualization configuration.
    10. Maintain lightweight conversation memory.
    11. Trigger investigation workflows for investigation-style questions.

    IMPORTANT:
    - Gemini is used ONLY from the backend.
    - The Gemini API key is never exposed to the frontend.
    - Generated SQL is ALWAYS passed through the read-only validator.
    """

    # ---------------------------------------------------------
    # Conversation memory
    # ---------------------------------------------------------

    _conversation_memory: Dict[str, List[Dict[str, Any]]] = {}

    # Gemini model that has been successfully tested with the
    # user's current API key.
    GEMINI_MODEL = "gemini-3.5-flash"

    # ---------------------------------------------------------
    # Main natural-language processing pipeline
    # ---------------------------------------------------------

    @staticmethod
    def process_natural_language_question(
        question: str,
        conversation_id: Optional[str] = None
    ) -> Dict[str, Any]:

        q_str = (question or "").strip()

        # -----------------------------------------------------
        # Empty question
        # -----------------------------------------------------

        if not q_str:
            return {
                "status": "success",
                "question": "",
                "answer": (
                    "I can help explore your database. Try asking "
                    "something specific such as 'show me customers', "
                    "'what are the top products', or "
                    "'how many orders are there?'."
                ),
                "sql": None,
                "tables_used": [],
                "evidence": [
                    "No question provided; returned guided prompt"
                ],
                "confidence": "low",
                "data": [],
                "visualization": None,
                "investigation": None
            }

        # -----------------------------------------------------
        # Resolve follow-up question using conversation memory
        # -----------------------------------------------------

        resolved_question = q_str

        if conversation_id:
            resolved_question = (
                SQLGenerationService._resolve_follow_up_question(
                    q_str,
                    conversation_id
                )
            )

        # -----------------------------------------------------
        # Get database schema
        # -----------------------------------------------------

        schema = schema_service.get_database_schema()
        tables = schema.get("tables", [])

        if not tables:
            return {
                "status": "error",
                "question": resolved_question,
                "answer": (
                    "No tables were found in the connected database."
                ),
                "sql": None,
                "tables_used": [],
                "evidence": [],
                "confidence": "low",
                "data": [],
                "visualization": None,
                "investigation": None
            }

        # -----------------------------------------------------
        # Detect vague questions
        # -----------------------------------------------------

        if SQLGenerationService._should_offer_guidance(
            resolved_question,
            tables
        ):
            return {
                "status": "success",
                "question": resolved_question,
                "answer": (
                    "I can help explore your database. Try asking "
                    "something specific such as 'show me customers', "
                    "'what are the top products', or "
                    "'how many orders are there?'."
                ),
                "sql": None,
                "tables_used": [],
                "evidence": [
                    "Guided prompt generated for vague request"
                ],
                "confidence": "low",
                "data": [],
                "visualization": None,
                "investigation": None
            }

        # -----------------------------------------------------
        # Step 1: Generate SQL
        # -----------------------------------------------------

        sql, tables_used, confidence = (
            SQLGenerationService._generate_sql(
                resolved_question,
                schema
            )
        )

        # -----------------------------------------------------
        # No SQL generated
        # -----------------------------------------------------

        if not sql:

            available_tables = [
                t["name"]
                for t in tables
                if t.get("name")
            ]

            return {
                "status": "success",
                "question": resolved_question,
                "answer": (
                    f"I analyzed your database schema containing "
                    f"tables [{', '.join(available_tables)}], but I "
                    f"could not formulate a clear query for "
                    f"'{resolved_question}'. Try asking about row "
                    f"counts, top records, or specific table columns."
                ),
                "sql": None,
                "tables_used": [],
                "evidence": [
                    "Schema inspected",
                    f"Analyzed {len(tables)} tables"
                ],
                "confidence": "low",
                "data": [],
                "visualization": None,
                "investigation": None
            }

        # -----------------------------------------------------
        # Step 2: Security validation
        # -----------------------------------------------------

        is_valid, err_msg = validate_readonly_sql(sql)

        if not is_valid:
            return {
                "status": "error",
                "question": resolved_question,
                "answer": (
                    f"SQL Security Warning: {err_msg}"
                ),
                "sql": sql,
                "tables_used": tables_used,
                "evidence": [
                    "Query blocked by security validator"
                ],
                "confidence": "low",
                "data": [],
                "visualization": None,
                "investigation": None
            }

        # -----------------------------------------------------
        # Step 3: Enforce query limit
        # -----------------------------------------------------

        safe_sql = enforce_query_limit(
            sql,
            default_limit=100
        )

        # -----------------------------------------------------
        # Step 4: Execute safe SQL
        # -----------------------------------------------------

        engine = db_manager.get_engine()
        query_data: List[Dict[str, Any]] = []

        try:

            with engine.connect() as conn:

                result = conn.execute(
                    text(safe_sql)
                )

                rows = result.fetchall()

                if rows:

                    keys = list(result.keys())

                    for row in rows:

                        query_data.append(
                            dict(zip(keys, row))
                        )

        except Exception as ex:

            return {
                "status": "error",
                "question": resolved_question,
                "answer": (
                    "Failed to execute generated SQL query: "
                    f"{str(ex)}"
                ),
                "sql": safe_sql,
                "tables_used": tables_used,
                "evidence": [
                    f"Execution error: {str(ex)}"
                ],
                "confidence": "low",
                "data": [],
                "visualization": None,
                "investigation": None
            }

        # -----------------------------------------------------
        # Step 5: Build human-readable response
        # -----------------------------------------------------

        (
            answer_text,
            evidence,
            vis_config
        ) = SQLGenerationService._build_answer_and_visualization(
            resolved_question,
            query_data,
            safe_sql,
            tables_used
        )

        # -----------------------------------------------------
        # Step 6: Investigation workflow
        # -----------------------------------------------------

        investigation_payload = None

        if SQLGenerationService._is_investigation_prompt(
            resolved_question
        ):

            try:

                investigation_payload = (
                    investigation_service.run_investigation(
                        resolved_question
                    )
                )

            except Exception as investigation_error:

                print(
                    "Investigation service failed:",
                    investigation_error
                )

                investigation_payload = None

        # -----------------------------------------------------
        # Step 7: Remember conversation
        # -----------------------------------------------------

        if conversation_id:

            SQLGenerationService._remember_conversation(
                conversation_id,
                resolved_question,
                answer_text,
                tables_used
            )

        # -----------------------------------------------------
        # Final response
        # -----------------------------------------------------

        return {
            "status": "success",
            "question": resolved_question,
            "answer": answer_text,
            "sql": safe_sql,
            "tables_used": tables_used,
            "evidence": evidence,
            "confidence": confidence,
            "data": query_data,
            "visualization": vis_config,
            "investigation": investigation_payload
        }

    # =========================================================
    # GUIDANCE
    # =========================================================

    @staticmethod
    def _should_offer_guidance(
        question: str,
        tables: List[Dict[str, Any]]
    ) -> bool:

        q_lower = (question or "").strip().lower()

        if not q_lower:
            return True

        # -----------------------------------------------------
        # Check whether question directly mentions a table
        # -----------------------------------------------------

        table_names = {
            t["name"].lower()
            for t in tables
            if t.get("name")
        }

        if any(
            name in q_lower
            for name in table_names
        ):
            return False

        # -----------------------------------------------------
        # Intent words
        # -----------------------------------------------------

        intent_tokens = [
            "show",
            "list",
            "find",
            "search",
            "give",
            "top",
            "highest",
            "lowest",
            "total",
            "sum",
            "count",
            "how many",
            "average",
            "which",
            "who",
            "what",
            "where",
            "why"
        ]

        has_intent = any(
            token in q_lower
            for token in intent_tokens
        )

        if not has_intent:
            return True

        # -----------------------------------------------------
        # Specific database-related words
        # -----------------------------------------------------

        specific_tokens = [
            "customer",
            "customers",
            "product",
            "products",
            "order",
            "orders",
            "review",
            "reviews",
            "record",
            "records",
            "row",
            "rows",
            "table",
            "tables",
            "sales",
            "revenue",
            "amount",
            "price",
            "city",
            "category",
            "email",
            "name",
            "status"
        ]

        if any(
            token in q_lower
            for token in specific_tokens
        ):
            return False

        return True

    # =========================================================
    # INVESTIGATION DETECTION
    # =========================================================

    @staticmethod
    def _is_investigation_prompt(
        question: str
    ) -> bool:

        q_lower = (
            question or ""
        ).strip().lower()

        if not q_lower:
            return False

        investigation_tokens = [
            "investigate",
            "investigation",
            "why",
            "root cause",
            "cause",
            "drop",
            "decline",
            "anomaly",
            "issue",
            "problem",
            "unexpected",
            "what happened"
        ]

        return any(
            token in q_lower
            for token in investigation_tokens
        )

    # =========================================================
    # FOLLOW-UP QUESTION RESOLUTION
    # =========================================================

    @staticmethod
    def _resolve_follow_up_question(
        question: str,
        conversation_id: str
    ) -> str:

        memory = (
            SQLGenerationService
            ._conversation_memory
            .get(conversation_id, [])
        )

        if not memory:
            return question

        q_lower = question.lower().strip()

        pronouns = [
            "they",
            "them",
            "their",
            "he",
            "she",
            "it",
            "this",
            "that"
        ]

        if not any(
            token in q_lower
            for token in pronouns
        ):
            return question

        # -----------------------------------------------------
        # Use recent conversation context
        # -----------------------------------------------------

        recent_context = " ".join(
            entry.get("answer", "")
            for entry in memory[-2:]
        )

        # -----------------------------------------------------
        # Find possible entity names
        # -----------------------------------------------------

        entity_candidates = re.findall(
            r"\b[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*\b",
            recent_context
        )

        if entity_candidates:

            entity = entity_candidates[-1]

            for pronoun in pronouns:

                if pronoun in q_lower:

                    return re.sub(
                        rf"\b{re.escape(pronoun)}\b",
                        entity,
                        question,
                        flags=re.IGNORECASE
                    )

        return question

    # =========================================================
    # CONVERSATION MEMORY
    # =========================================================

    @staticmethod
    def _remember_conversation(
        conversation_id: str,
        question: str,
        answer: str,
        tables_used: List[str]
    ) -> None:

        entry = {
            "question": question,
            "answer": answer,
            "tables_used": tables_used
        }

        existing = (
            SQLGenerationService
            ._conversation_memory
            .setdefault(
                conversation_id,
                []
            )
        )

        existing.append(entry)

        # Keep only the latest six messages.
        if len(existing) > 6:
            existing[:] = existing[-6:]

    # =========================================================
    # SQL GENERATION
    # =========================================================

    @staticmethod
    def _generate_sql(
        question: str,
        schema: Dict[str, Any]
    ) -> tuple[Optional[str], List[str], str]:

        """
        Generates SQL using Gemini first.

        If Gemini fails for any reason, DataNova falls back
        to the existing dynamic schema-based SQL engine.
        """

        q_lower = question.lower()
        tables = schema.get("tables", [])

        # -----------------------------------------------------
        # Try Gemini first
        # -----------------------------------------------------

        if settings.LLM_API_KEY:

            try:

                sql, tables_used = (
                    SQLGenerationService._call_llm_api(
                        question,
                        schema
                    )
                )

                if sql:

                    return (
                        sql,
                        tables_used,
                        "high"
                    )

            except Exception as e:

                print(
                    "Gemini API call failed. "
                    "Falling back to dynamic schema engine:",
                    e
                )

        # -----------------------------------------------------
        # Dynamic fallback engine
        # -----------------------------------------------------

        matched_table = None

        for table in tables:

            table_name = (
                table.get("name", "")
                .lower()
            )

            if not table_name:
                continue

            if (
                table_name in q_lower
                or (
                    len(table_name) > 3
                    and table_name[:-1] in q_lower
                )
            ):

                matched_table = table
                break

        # -----------------------------------------------------
        # Default to first table
        # -----------------------------------------------------

        if not matched_table and tables:

            matched_table = tables[0]

        if not matched_table:

            return None, [], "low"

        tbl_name = matched_table["name"]

        columns = matched_table.get(
            "columns",
            []
        )

        col_names = [
            c["name"]
            for c in columns
            if c.get("name")
        ]

        # -----------------------------------------------------
        # COUNT queries
        # -----------------------------------------------------

        if any(
            word in q_lower
            for word in [
                "how many",
                "count",
                "number of",
                "total number"
            ]
        ):

            sql = (
                f'SELECT COUNT(*) AS total_count '
                f'FROM "{tbl_name}"'
            )

            return (
                sql,
                [tbl_name],
                "high"
            )

        # -----------------------------------------------------
        # Find numeric metric column
        # -----------------------------------------------------

        metric_col = None

        for column in columns:

            semantic_type = column.get(
                "semantic_type"
            )

            if (
                semantic_type in (
                    "CURRENCY",
                    "NUMERIC"
                )
                and not column.get(
                    "primary_key",
                    False
                )
            ):

                metric_col = column["name"]
                break

        # -----------------------------------------------------
        # Find category column
        # -----------------------------------------------------

        group_col = None

        for column in columns:

            semantic_type = column.get(
                "semantic_type"
            )

            column_name = column.get(
                "name",
                ""
            )

            if (
                semantic_type == "CATEGORY"
                or "city" in column_name.lower()
                or "category" in column_name.lower()
            ):

                group_col = column_name
                break

        # -----------------------------------------------------
        # GROUP BY / highest / top
        # -----------------------------------------------------

        if (
            (
                "by" in q_lower
                or "highest" in q_lower
                or "top" in q_lower
            )
            and group_col
            and metric_col
        ):

            sql = f"""
SELECT
    "{group_col}",
    SUM("{metric_col}") AS total_val,
    COUNT(*) AS count_val
FROM "{tbl_name}"
GROUP BY "{group_col}"
ORDER BY total_val DESC
LIMIT 10
""".strip()

            return (
                sql,
                [tbl_name],
                "high"
            )

        # -----------------------------------------------------
        # TOP / HIGHEST / BEST
        # -----------------------------------------------------

        if any(
            word in q_lower
            for word in [
                "top",
                "highest",
                "best"
            ]
        ):

            if metric_col:

                sql = (
                    f'SELECT * FROM "{tbl_name}" '
                    f'ORDER BY "{metric_col}" DESC '
                    f'LIMIT 5'
                )

            else:

                primary_keys = (
                    matched_table.get(
                        "primary_keys",
                        []
                    )
                )

                pk = (
                    primary_keys[0]
                    if primary_keys
                    else (
                        col_names[0]
                        if col_names
                        else None
                    )
                )

                if not pk:
                    return None, [], "low"

                sql = (
                    f'SELECT * FROM "{tbl_name}" '
                    f'ORDER BY "{pk}" DESC '
                    f'LIMIT 5'
                )

            return (
                sql,
                [tbl_name],
                "high"
            )

        # -----------------------------------------------------
        # TOTAL / SUM / REVENUE
        # -----------------------------------------------------

        if any(
            word in q_lower
            for word in [
                "total",
                "sum",
                "revenue"
            ]
        ):

            if metric_col:

                sql = (
                    f'SELECT '
                    f'SUM("{metric_col}") AS total_sum, '
                    f'AVG("{metric_col}") AS avg_val '
                    f'FROM "{tbl_name}"'
                )

                return (
                    sql,
                    [tbl_name],
                    "high"
                )

        # -----------------------------------------------------
        # Relationship / JOIN logic
        # -----------------------------------------------------

        if (
            len(tables) > 1
            and any(
                word in q_lower
                for word in [
                    "customer",
                    "spent",
                    "join"
                ]
            )
        ):

            for table in tables:

                relationships = table.get(
                    "relationships",
                    []
                )

                for relationship in relationships:

                    from_columns = relationship.get(
                        "from_columns",
                        []
                    )

                    from_col = (
                        from_columns[0]
                        if from_columns
                        else None
                    )

                    to_table = relationship.get(
                        "to_table"
                    )

                    to_columns = relationship.get(
                        "to_columns",
                        []
                    )

                    to_col = (
                        to_columns[0]
                        if to_columns
                        else "id"
                    )

                    if from_col and to_table:

                        sql = f"""
SELECT
    parent.*,
    COUNT(child.id) AS total_orders
FROM "{to_table}" parent
JOIN "{table['name']}" child
    ON parent."{to_col}" = child."{from_col}"
GROUP BY parent."{to_col}"
ORDER BY total_orders DESC
LIMIT 5
""".strip()

                        return (
                            sql,
                            [
                                to_table,
                                table["name"]
                            ],
                            "high"
                        )

        # -----------------------------------------------------
        # Generic SELECT fallback
        # -----------------------------------------------------

        if not col_names:

            return None, [], "low"

        selected_columns = col_names[:6]

        cols_formatted = ", ".join(
            f'"{column}"'
            for column in selected_columns
        )

        sql = (
            f'SELECT {cols_formatted} '
            f'FROM "{tbl_name}" '
            f'LIMIT 20'
        )

        return (
            sql,
            [tbl_name],
            "medium"
        )

    # =========================================================
    # GEMINI API
    # =========================================================

    @staticmethod
    def _call_llm_api(
        question: str,
        schema: Dict[str, Any]
    ) -> tuple[Optional[str], List[str]]:

        """
        Generates read-only SQLite SQL using Gemini.

        IMPORTANT:
        This method never executes the generated SQL.
        The caller validates the SQL separately using
        validate_readonly_sql().
        """

        # -----------------------------------------------------
        # Build compact schema description
        # -----------------------------------------------------

        schema_summary = []

        for table in schema.get("tables", []):

            table_name = table.get(
                "name",
                ""
            )

            columns = table.get(
                "columns",
                []
            )

            column_descriptions = []

            for column in columns:

                column_name = column.get(
                    "name",
                    ""
                )

                column_type = column.get(
                    "type",
                    "UNKNOWN"
                )

                semantic_type = column.get(
                    "semantic_type",
                    ""
                )

                primary_key = column.get(
                    "primary_key",
                    False
                )

                description = (
                    f"{column_name} "
                    f"(type={column_type}"
                )

                if semantic_type:
                    description += (
                        f", semantic={semantic_type}"
                    )

                if primary_key:
                    description += ", primary_key=true"

                description += ")"

                column_descriptions.append(
                    description
                )

            table_description = (
                f"Table '{table_name}': "
                f"{', '.join(column_descriptions)}"
            )

            schema_summary.append(
                table_description
            )

        schema_text = "\n".join(
            schema_summary
        )

        # -----------------------------------------------------
        # Relationship information
        # -----------------------------------------------------

        relationship_lines = []

        for table in schema.get("tables", []):

            table_name = table.get(
                "name",
                ""
            )

            for relationship in table.get(
                "relationships",
                []
            ):

                from_columns = relationship.get(
                    "from_columns",
                    []
                )

                to_table = relationship.get(
                    "to_table",
                    ""
                )

                to_columns = relationship.get(
                    "to_columns",
                    []
                )

                if (
                    from_columns
                    and to_table
                    and to_columns
                ):

                    relationship_lines.append(
                        f"{table_name}."
                        f"{from_columns[0]} -> "
                        f"{to_table}."
                        f"{to_columns[0]}"
                    )

        relationship_text = (
            "\n".join(relationship_lines)
            if relationship_lines
            else "No explicit relationships detected."
        )

        # -----------------------------------------------------
        # Gemini prompt
        # -----------------------------------------------------

        prompt = f"""
You are DataNova's SQL generation engine.

Your task is to convert the user's natural-language
database question into ONE valid SQLite SQL query.

DATABASE SCHEMA:
{schema_text}

RELATIONSHIPS:
{relationship_text}

USER QUESTION:
{question}

STRICT RULES:

1. Return ONLY SQL.
2. The SQL must be read-only.
3. Only SELECT statements are allowed.
4. WITH queries are allowed when they ultimately produce
   a read-only SELECT result.
5. NEVER use INSERT.
6. NEVER use UPDATE.
7. NEVER use DELETE.
8. NEVER use DROP.
9. NEVER use ALTER.
10. NEVER use CREATE.
11. NEVER use REPLACE.
12. NEVER use TRUNCATE.
13. NEVER use PRAGMA.
14. NEVER modify the database.
15. Use ONLY tables and columns that exist in the schema.
16. Use SQLite-compatible SQL syntax.
17. Use double quotes around table and column identifiers
    when necessary.
18. Do not invent tables.
19. Do not invent columns.
20. If the question asks for a count, use COUNT().
21. If the question asks for totals, use SUM().
22. If the question asks for averages, use AVG().
23. If the question asks for highest/top records, use
    ORDER BY ... DESC.
24. For ranking questions, return a reasonable LIMIT.
25. For potentially large result sets, use LIMIT 100.
26. Do not include Markdown.
27. Do not include ```sql.
28. Do not explain the query.
29. Return exactly one SQL statement.

Generate the SQL now.
"""

        # -----------------------------------------------------
        # Create Gemini client
        # -----------------------------------------------------

        client = genai.Client(
            api_key=settings.LLM_API_KEY
        )

        # -----------------------------------------------------
        # Call Gemini
        # -----------------------------------------------------

        response = client.models.generate_content(
            model=SQLGenerationService.GEMINI_MODEL,
            contents=prompt
        )

        # -----------------------------------------------------
        # Extract Gemini response
        # -----------------------------------------------------

        content = getattr(
            response,
            "text",
            None
        )

        if not content:

            return None, []

        clean_sql = content.strip()

        # -----------------------------------------------------
        # Remove accidental Markdown fences
        # -----------------------------------------------------

        clean_sql = re.sub(
            r"^```(?:sql)?\s*",
            "",
            clean_sql,
            flags=re.IGNORECASE
        )

        clean_sql = re.sub(
            r"\s*```$",
            "",
            clean_sql
        )

        clean_sql = clean_sql.strip()

        # -----------------------------------------------------
        # Remove accidental leading SQL label
        # -----------------------------------------------------

        if clean_sql.lower().startswith("sql:"):

            clean_sql = clean_sql[4:].strip()

        # -----------------------------------------------------
        # Basic empty response protection
        # -----------------------------------------------------

        if not clean_sql:

            return None, []

        # -----------------------------------------------------
        # Determine tables used
        # -----------------------------------------------------

        tables_used = []

        sql_lower = clean_sql.lower()

        for table in schema.get(
            "tables",
            []
        ):

            table_name = table.get(
                "name",
                ""
            )

            if (
                table_name
                and table_name.lower() in sql_lower
            ):

                tables_used.append(
                    table_name
                )

        # -----------------------------------------------------
        # Return generated SQL
        # -----------------------------------------------------

        return (
            clean_sql,
            tables_used
        )

    # =========================================================
    # ANSWER + VISUALIZATION
    # =========================================================

    @staticmethod
    def _build_answer_and_visualization(
        question: str,
        data: List[Dict[str, Any]],
        sql: str,
        tables_used: List[str]
    ):

        # -----------------------------------------------------
        # No results
        # -----------------------------------------------------

        if not data:

            return (
                (
                    "The query executed successfully, "
                    "but returned 0 rows matching your criteria."
                ),
                [
                    "Executed read-only SQL",
                    "0 matching records found"
                ],
                None
            )

        # -----------------------------------------------------
        # Basic result information
        # -----------------------------------------------------

        row_count = len(data)

        first_row = data[0]

        keys = list(
            first_row.keys()
        )

        evidence = [
            (
                f"Analyzed {row_count} "
                f"record{'s' if row_count != 1 else ''} "
                f"from table(s): "
                f"{', '.join(tables_used)}"
            ),
            (
                "Query result schema: "
                f"[{', '.join(keys)}]"
            )
        ]

        # -----------------------------------------------------
        # Single-value result
        # -----------------------------------------------------

        if (
            row_count == 1
            and len(keys) == 1
        ):

            key = keys[0]

            value = first_row[key]

            if isinstance(
                value,
                (int, float)
            ):

                value_formatted = (
                    f"{value:,.2f}"
                )

            else:

                value_formatted = str(
                    value
                )

            answer_text = (
                f"The resulting **{key}** "
                f"for your query is "
                f"**{value_formatted}**."
            )

            evidence.append(
                f"Fact: {key} = {value_formatted}"
            )

            vis_config = {
                "type": "stat",
                "title": (
                    key
                    .replace("_", " ")
                    .capitalize()
                ),
                "data": [
                    {
                        "label": key,
                        "value": value
                    }
                ]
            }

            return (
                answer_text,
                evidence,
                vis_config
            )

        # -----------------------------------------------------
        # Find X and Y columns for visualization
        # -----------------------------------------------------

        x_col = None
        y_col = None

        for key in keys:

            value = first_row.get(key)

            if (
                isinstance(
                    value,
                    (int, float)
                )
                and y_col is None
            ):

                y_col = key

            elif (
                isinstance(
                    value,
                    str
                )
                and x_col is None
            ):

                x_col = key

        # -----------------------------------------------------
        # Visualization
        # -----------------------------------------------------

        vis_config = None

        if (
            x_col
            and y_col
            and row_count > 1
        ):

            top_entity = (
                first_row[x_col]
            )

            top_value = (
                first_row[y_col]
            )

            if (
                isinstance(
                    top_value,
                    (int, float)
                )
            ):

                if any(
                    keyword in y_col.lower()
                    for keyword in [
                        "revenue",
                        "amount",
                        "spent",
                        "price",
                        "salary",
                        "cost"
                    ]
                ):

                    top_value_formatted = (
                        f"₹{top_value:,.2f}"
                    )

                else:

                    top_value_formatted = (
                        f"{top_value:,.2f}"
                    )

            else:

                top_value_formatted = str(
                    top_value
                )

            answer_text = (
                f"Analysis indicates that "
                f"**{top_entity}** holds the "
                f"highest rank with "
                f"**{top_value_formatted}** "
                f"({y_col.replace('_', ' ')}). "
                f"A total of {row_count} "
                f"items were retrieved."
            )

            evidence.append(
                (
                    f"Top Performer: "
                    f"{top_entity} "
                    f"({top_value_formatted})"
                )
            )

            # -------------------------------------------------
            # Select chart type
            # -------------------------------------------------

            chart_type = (
                "line"
                if (
                    "date" in x_col.lower()
                    or "time" in x_col.lower()
                )
                else "bar"
            )

            vis_config = {
                "type": chart_type,
                "title": (
                    f"{y_col.replace('_', ' ').title()} "
                    f"by "
                    f"{x_col.replace('_', ' ').title()}"
                ),
                "x_key": x_col,
                "y_keys": [y_col],
                "data": data[:10]
            }

        # -----------------------------------------------------
        # Generic table result
        # -----------------------------------------------------

        else:

            table_name = (
                tables_used[0]
                if tables_used
                else "data"
            )

            answer_text = (
                f"Retrieved {row_count} "
                f"records from database table "
                f"**{table_name}**."
            )

            vis_config = {
                "type": "table",
                "title": (
                    f"Data Output "
                    f"({row_count} rows)"
                ),
                "data": data[:10]
            }

        return (
            answer_text,
            evidence,
            vis_config
        )


# =============================================================
# SERVICE INSTANCE
# =============================================================

sql_generation_service = SQLGenerationService()
