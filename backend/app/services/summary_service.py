from typing import Dict, Any, List
from app.services.schema_service import schema_service
from app.services.profiling_service import profiling_service
from app.core.database import db_manager


class SummaryService:
    @staticmethod
    def build_database_summary() -> Dict[str, Any]:
        schema = schema_service.get_database_schema()
        tables = schema.get("tables", [])
        top_tables = sorted(tables, key=lambda item: item.get("row_count", 0), reverse=True)[:3]
        focus_areas: List[str] = []
        highlights: List[str] = []

        if not tables:
            return {
                "status": "success",
                "summary": "The active database is currently empty.",
                "highlights": ["No tables detected."],
                "focus_areas": ["Connect a database or seed data to begin analysis."],
                "table_count": 0,
                "total_rows": 0,
                "tables": []
            }

        for table in top_tables:
            highlights.append(f"{table['name']} contains {table['row_count']} rows and {table['column_count']} columns.")

        if schema.get("relationships_count", 0) > 0:
            focus_areas.append("Relationship integrity looks healthy and can support cross-table discovery.")
        else:
            focus_areas.append("This schema is lightweight, so relationship-based investigation will be limited.")

        high_null_tables = []
        for table in tables:
            null_ratio = 0.0
            for column in table.get("columns", []):
                if column.get("semantic_type") in {"TEXT", "CATEGORY"}:
                    null_ratio += column.get("nullable", True)
            if null_ratio > 0:
                high_null_tables.append(table["name"])

        if high_null_tables:
            focus_areas.append("Some fields may benefit from data-quality review, especially in columns with missing values.")
        else:
            focus_areas.append("The current dataset appears well-structured for routine exploration.")

        summary = (
            f"The active {schema.get('db_type', 'database')} database '{schema.get('database', 'unknown')}' "
            f"contains {schema.get('table_count', 0)} tables and {schema.get('total_rows', 0)} rows. "
            f"The most prominent tables are {', '.join(table['name'] for table in top_tables[:2])}."
        )

        return {
            "status": "success",
            "summary": summary,
            "highlights": highlights,
            "focus_areas": focus_areas,
            "table_count": schema.get("table_count", 0),
            "total_rows": schema.get("total_rows", 0),
            "tables": [table["name"] for table in top_tables]
        }


summary_service = SummaryService()
