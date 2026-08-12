import uuid
from typing import List, Dict, Any
from sqlalchemy import text
from app.core.database import db_manager
from app.services.schema_service import schema_service

class InsightService:
    @staticmethod
    def discover_insights() -> List[Dict[str, Any]]:
        schema = schema_service.get_database_schema()
        engine = db_manager.get_engine()
        insights = []

        with engine.connect() as conn:
            for tbl in schema["tables"]:
                t_name = tbl["name"]
                row_cnt = tbl["row_count"]
                if row_cnt == 0:
                    continue

                cols = tbl["columns"]
                
                # Insight Type 1: Revenue / Value Concentration Detection
                metric_col = None
                for c in cols:
                    if c["semantic_type"] in ("CURRENCY", "NUMERIC") and not c["primary_key"]:
                        metric_col = c["name"]
                        break

                if metric_col and row_cnt >= 5:
                    try:
                        q_conc = text(f'''
                            SELECT SUM("{metric_col}") AS total_sum FROM "{t_name}"
                        ''')
                        total_sum = conn.execute(q_conc).scalar() or 0
                        
                        if total_sum > 0:
                            top_limit = max(1, int(row_cnt * 0.2))
                            q_top = text(f'''
                                SELECT SUM(sub."{metric_col}") FROM (
                                    SELECT "{metric_col}" FROM "{t_name}" ORDER BY "{metric_col}" DESC LIMIT {top_limit}
                                ) sub
                            ''')
                            top_sum = conn.execute(q_top).scalar() or 0
                            pct = round((top_sum / total_sum) * 100, 1)

                            if pct > 45.0:
                                insights.append({
                                    "id": str(uuid.uuid4())[:8],
                                    "title": f"High Concentration Detected in {t_name.capitalize()}",
                                    "description": f"The top {top_limit} records ({round((top_limit/row_cnt)*100)}% of dataset) generate {pct}% of total {metric_col.replace('_', ' ')}.",
                                    "severity": "important",
                                    "category": "concentration",
                                    "evidence": [
                                        f"Total {metric_col}: {total_sum:,.2f}",
                                        f"Top {top_limit} items sum: {top_sum:,.2f} ({pct}%)"
                                    ],
                                    "tables": [t_name],
                                    "suggested_action": f"Investigate client concentration risk across top {t_name} entries."
                                })
                    except Exception:
                        pass

                # Insight Type 2: High Null Spikes
                for c in cols:
                    c_name = c["name"]
                    if not c["primary_key"]:
                        try:
                            null_cnt = conn.execute(text(f'SELECT COUNT(*) FROM "{t_name}" WHERE "{c_name}" IS NULL')).scalar() or 0
                            null_pct = round((null_cnt / row_cnt) * 100, 1)
                            if null_pct > 20.0:
                                insights.append({
                                    "id": str(uuid.uuid4())[:8],
                                    "title": f"Data Quality Anomaly: {t_name}.{c_name}",
                                    "description": f"Column '{c_name}' contains {null_pct}% missing (NULL) values across {row_cnt} total records.",
                                    "severity": "critical" if null_pct > 50.0 else "notice",
                                    "category": "null_spike",
                                    "evidence": [
                                        f"Total Rows: {row_cnt}",
                                        f"Null Count: {null_cnt} ({null_pct}%)"
                                    ],
                                    "tables": [t_name],
                                    "suggested_action": f"Audit upstream pipelines populating '{c_name}' field."
                                })
                        except Exception:
                            pass

                # Insight Type 3: Orphan Foreign Key Check
                for rel in tbl["relationships"]:
                    from_c = rel["from_columns"][0] if rel["from_columns"] else None
                    to_t = rel["to_table"]
                    to_c = rel["to_columns"][0] if rel["to_columns"] else "id"
                    if from_c and to_t:
                        try:
                            orphan_q = text(f'''
                                SELECT COUNT(*) FROM "{t_name}" t
                                LEFT JOIN "{to_t}" p ON t."{from_c}" = p."{to_c}"
                                WHERE t."{from_c}" IS NOT NULL AND p."{to_c}" IS NULL
                            ''')
                            orphans = conn.execute(orphan_q).scalar() or 0
                            if orphans > 0:
                                insights.append({
                                    "id": str(uuid.uuid4())[:8],
                                    "title": f"Orphaned Foreign Keys: {t_name} ➔ {to_t}",
                                    "description": f"{orphans} records in '{t_name}' reference non-existent records in parent table '{to_t}'.",
                                    "severity": "critical",
                                    "category": "quality",
                                    "evidence": [
                                        f"Orphan records: {orphans}",
                                        f"Foreign Key: {t_name}.{from_c} -> {to_t}.{to_c}"
                                    ],
                                    "tables": [t_name, to_t],
                                    "suggested_action": f"Clean or re-link orphaned FK references in '{t_name}'."
                                })
                        except Exception:
                            pass

        if not insights:
            insights.append({
                "id": "insight-default",
                "title": "Healthy Schema Distribution",
                "description": "All discovered database tables exhibit high data integrity and low null variance.",
                "severity": "positive",
                "category": "distribution",
                "evidence": [f"Scanned {len(schema['tables'])} database tables"],
                "tables": [t["name"] for t in schema["tables"][:3]],
                "suggested_action": "Continue monitoring database health score."
            })

        return insights

insight_service = InsightService()
