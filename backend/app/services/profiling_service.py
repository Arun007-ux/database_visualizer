from typing import Dict, Any, List
from sqlalchemy import text, inspect
from app.core.database import db_manager

class ProfilingService:
    @staticmethod
    def profile_table(table_name: str) -> Dict[str, Any]:
        engine = db_manager.get_engine()
        inspector = inspect(engine)
        
        table_names = inspector.get_table_names()
        if table_name not in table_names:
            raise ValueError(f"Table '{table_name}' does not exist in the active database.")

        columns_raw = inspector.get_columns(table_name)
        pk_constraint = inspector.get_pk_constraint(table_name)
        primary_keys = pk_constraint.get("constrained_columns", []) if pk_constraint else []

        profiles = []
        
        with engine.connect() as conn:
            total_rows = conn.execute(text(f'SELECT COUNT(*) FROM "{table_name}"')).scalar() or 0

            for col in columns_raw:
                col_name = col["name"]
                col_type = str(col["type"]).upper()

                if total_rows == 0:
                    profiles.append({
                        "column_name": col_name,
                        "data_type": col_type,
                        "total_count": 0,
                        "null_count": 0,
                        "null_percentage": 0.0,
                        "unique_count": 0,
                        "unique_percentage": 0.0,
                        "min_val": None,
                        "max_val": None,
                        "avg_val": None,
                        "median_val": None,
                        "top_values": [],
                        "semantic_type": "UNKNOWN",
                        "quality_status": "Empty"
                    })
                    continue

                null_q = text(f'SELECT COUNT(*) FROM "{table_name}" WHERE "{col_name}" IS NULL')
                null_count = conn.execute(null_q).scalar() or 0
                null_pct = round((null_count / total_rows) * 100, 2)

                distinct_q = text(f'SELECT COUNT(DISTINCT "{col_name}") FROM "{table_name}" WHERE "{col_name}" IS NOT NULL')
                distinct_count = conn.execute(distinct_q).scalar() or 0
                unique_pct = round((distinct_count / total_rows) * 100, 2)

                min_val, max_val, avg_val = None, None, None
                is_numeric = any(t in col_type for t in ["INT", "FLOAT", "DOUBLE", "DECIMAL", "NUMERIC", "REAL"])
                is_date = any(t in col_type for t in ["DATE", "TIME", "TIMESTAMP"]) or "date" in col_name.lower() or "at" in col_name.lower()

                if is_numeric:
                    try:
                        stats_q = text(f'SELECT MIN("{col_name}"), MAX("{col_name}"), AVG("{col_name}") FROM "{table_name}" WHERE "{col_name}" IS NOT NULL')
                        res = conn.execute(stats_q).fetchone()
                        if res:
                            min_val = res[0]
                            max_val = res[1]
                            avg_val = round(float(res[2]), 2) if res[2] is not None else None
                    except Exception:
                        pass
                elif is_date:
                    try:
                        stats_q = text(f'SELECT MIN("{col_name}"), MAX("{col_name}") FROM "{table_name}" WHERE "{col_name}" IS NOT NULL')
                        res = conn.execute(stats_q).fetchone()
                        if res:
                            min_val = str(res[0]) if res[0] else None
                            max_val = str(res[1]) if res[1] else None
                    except Exception:
                        pass

                top_values = []
                try:
                    top_q = text(f'SELECT "{col_name}" AS val, COUNT(*) AS cnt FROM "{table_name}" WHERE "{col_name}" IS NOT NULL GROUP BY "{col_name}" ORDER BY cnt DESC LIMIT 5')
                    top_res = conn.execute(top_q).fetchall()
                    for r in top_res:
                        top_values.append({"value": str(r[0]), "count": r[1]})
                except Exception:
                    pass

                sem = "TEXT"
                col_name_lower = col_name.lower()
                if "email" in col_name_lower:
                    sem = "EMAIL"
                elif col_name in primary_keys or "id" in col_name_lower:
                    sem = "IDENTIFIER"
                elif is_date:
                    sem = "DATETIME"
                elif any(k in col_name_lower for k in ["price", "amount", "cost", "total", "revenue", "salary"]):
                    sem = "CURRENCY"
                elif is_numeric:
                    sem = "NUMERIC"
                elif unique_pct < 20 or "status" in col_name_lower or "category" in col_name_lower or "city" in col_name_lower:
                    sem = "CATEGORY"

                quality = "Good"
                if null_pct > 30.0:
                    quality = "High Null Rate"
                elif col_name in primary_keys and null_count > 0:
                    quality = "PK Constraint Warning"
                elif unique_pct == 100.0 and total_rows > 5:
                    quality = "Unique Key Candidate"

                profiles.append({
                    "column_name": col_name,
                    "data_type": col_type,
                    "total_count": total_rows,
                    "null_count": null_count,
                    "null_percentage": null_pct,
                    "unique_count": distinct_count,
                    "unique_percentage": unique_pct,
                    "min_val": min_val,
                    "max_val": max_val,
                    "avg_val": avg_val,
                    "median_val": None,
                    "top_values": top_values,
                    "semantic_type": sem,
                    "quality_status": quality
                })

        return {
            "table_name": table_name,
            "row_count": total_rows,
            "column_count": len(profiles),
            "columns": profiles
        }

profiling_service = ProfilingService()
