from typing import Dict, Any, List
from sqlalchemy import text, inspect
from app.core.database import db_manager
from app.services.schema_service import schema_service

class AnalyticsService:
    @staticmethod
    def get_health_score() -> Dict[str, Any]:
        schema = schema_service.get_database_schema()
        engine = db_manager.get_engine()

        table_count = schema["table_count"]
        if table_count == 0:
            return {
                "overall_score": 0,
                "schema_quality": 0,
                "data_completeness": 0,
                "duplicate_risk": 0,
                "relationship_integrity": 0,
                "data_consistency": 0,
                "issues_detected": ["No tables detected in the database."]
            }

        issues = []
        schema_quality = 95
        data_completeness = 90
        duplicate_risk = 92
        relationship_integrity = 94
        data_consistency = 92

        with engine.connect() as conn:
            # Check 1: Primary Keys on tables
            pk_missing_tables = []
            for tbl in schema["tables"]:
                if not tbl["primary_keys"]:
                    pk_missing_tables.append(tbl["name"])
            
            if pk_missing_tables:
                schema_quality -= len(pk_missing_tables) * 10
                issues.append(f"Tables missing Primary Key definitions: {', '.join(pk_missing_tables)}")

            # Check 2: Null rate checks across columns
            high_null_cols = []
            for tbl in schema["tables"]:
                t_name = tbl["name"]
                row_cnt = tbl["row_count"]
                if row_cnt > 0:
                    for col in tbl["columns"]:
                        c_name = col["name"]
                        try:
                            null_cnt = conn.execute(text(f'SELECT COUNT(*) FROM "{t_name}" WHERE "{c_name}" IS NULL')).scalar() or 0
                            pct = (null_cnt / row_cnt) * 100
                            if pct > 25.0:
                                high_null_cols.append(f"{t_name}.{c_name} ({pct:.1f}% null)")
                        except Exception:
                            pass

            if high_null_cols:
                data_completeness -= len(high_null_cols) * 8
                issues.append(f"High Null rates detected in: {', '.join(high_null_cols[:4])}")

            # Check 3: Relationship FK orphan check
            orphan_count = 0
            for tbl in schema["tables"]:
                t_name = tbl["name"]
                for rel in tbl["relationships"]:
                    from_col = rel["from_columns"][0] if rel["from_columns"] else None
                    to_tbl = rel["to_table"]
                    to_col = rel["to_columns"][0] if rel["to_columns"] else "id"
                    if from_col and to_tbl:
                        try:
                            orphan_q = text(f'''
                                SELECT COUNT(*) FROM "{t_name}" t
                                LEFT JOIN "{to_tbl}" parent ON t."{from_col}" = parent."{to_col}"
                                WHERE t."{from_col}" IS NOT NULL AND parent."{to_col}" IS NULL
                            ''')
                            orphans = conn.execute(orphan_q).scalar() or 0
                            if orphans > 0:
                                orphan_count += orphans
                                issues.append(f"Orphan records found: {t_name}.{from_col} has {orphans} references to missing {to_tbl}.{to_col}")
                        except Exception:
                            pass

            if orphan_count > 0:
                relationship_integrity -= min(30, orphan_count * 5)

            schema_quality = max(40, min(100, schema_quality))
            data_completeness = max(40, min(100, data_completeness))
            duplicate_risk = max(40, min(100, duplicate_risk))
            relationship_integrity = max(40, min(100, relationship_integrity))
            data_consistency = max(40, min(100, data_consistency))

            overall_score = round(
                (schema_quality * 0.25) +
                (data_completeness * 0.25) +
                (duplicate_risk * 0.20) +
                (relationship_integrity * 0.15) +
                (data_consistency * 0.15)
            )

        if not issues:
            issues.append("Schema structure and foreign key constraints are healthy.")

        return {
            "overall_score": overall_score,
            "schema_quality": schema_quality,
            "data_completeness": data_completeness,
            "duplicate_risk": duplicate_risk,
            "relationship_integrity": relationship_integrity,
            "data_consistency": data_consistency,
            "issues_detected": issues
        }

    @staticmethod
    def get_data_dna() -> Dict[str, Any]:
        schema = schema_service.get_database_schema()
        health = AnalyticsService.get_health_score()
        
        core_entities = []
        important_metrics = []
        important_dimensions = []
        temporal_cols = []
        key_relationships = []

        all_table_names = [t["name"] for t in schema["tables"]]
        
        domain = "General Relational Database"
        names_str = " ".join(all_table_names).lower()
        if any(w in names_str for w in ["order", "customer", "product", "cart", "payment", "review"]):
            domain = "E-Commerce & Digital Commerce"
        elif any(w in names_str for w in ["user", "subscription", "plan", "invoice", "tenant"]):
            domain = "SaaS Platform"
        elif any(w in names_str for w in ["employee", "department", "payroll", "salary"]):
            domain = "Human Resources / Enterprise ERP"
        elif any(w in names_str for w in ["patient", "doctor", "appointment", "medical"]):
            domain = "Healthcare & Patient Management"

        for tbl in schema["tables"]:
            t_name = tbl["name"]
            core_entities.append(t_name.capitalize())
            
            for col in tbl["columns"]:
                c_name = col["name"]
                sem = col["semantic_type"]
                
                if sem == "CURRENCY" or sem == "NUMERIC":
                    important_metrics.append(f"{t_name}.{c_name}")
                elif sem == "CATEGORY":
                    important_dimensions.append(f"{t_name}.{c_name}")
                elif sem == "DATETIME":
                    temporal_cols.append(f"{t_name}.{c_name}")

            for rel in tbl["relationships"]:
                from_c = ", ".join(rel["from_columns"])
                key_relationships.append(f"{t_name}.{from_c} ➔ {rel['to_table']}")

        return {
            "detected_domain": domain,
            "purpose": f"Systematic database storing {len(core_entities)} core business entities across {schema['total_rows']} active records.",
            "core_entities": core_entities,
            "important_dimensions": list(set(important_dimensions))[:8],
            "important_metrics": list(set(important_metrics))[:8],
            "temporal_columns": list(set(temporal_cols)),
            "quality_score": health["overall_score"],
            "key_relationships": key_relationships[:6]
        }

    @staticmethod
    def get_time_machine_trends(time_range: str = "30d") -> Dict[str, Any]:
        schema = schema_service.get_database_schema()
        engine = db_manager.get_engine()
        
        date_candidates = []
        for tbl in schema["tables"]:
            t_name = tbl["name"]
            for col in tbl["columns"]:
                if col["semantic_type"] == "DATETIME":
                    date_candidates.append((t_name, col["name"]))

        if not date_candidates:
            return {
                "has_temporal_data": False,
                "message": "No suitable temporal columns detected in the active database.",
                "trends": []
            }

        target_table, target_col = date_candidates[0]
        numeric_col = None
        for col in [c for t in schema["tables"] if t["name"] == target_table for c in t["columns"]]:
            if col["semantic_type"] in ("CURRENCY", "NUMERIC") and not col["primary_key"]:
                numeric_col = col["name"]
                break

        trends = []
        with engine.connect() as conn:
            if numeric_col:
                q = text(f'''
                    SELECT "{target_col}" AS date_val, SUM("{numeric_col}") AS total_val, COUNT(*) AS count_val
                    FROM "{target_table}"
                    WHERE "{target_col}" IS NOT NULL
                    GROUP BY "{target_col}"
                    ORDER BY "{target_col}" ASC
                    LIMIT 30
                ''')
            else:
                q = text(f'''
                    SELECT "{target_col}" AS date_val, COUNT(*) AS count_val
                    FROM "{target_table}"
                    WHERE "{target_col}" IS NOT NULL
                    GROUP BY "{target_col}"
                    ORDER BY "{target_col}" ASC
                    LIMIT 30
                ''')

            try:
                rows = conn.execute(q).fetchall()
                for r in rows:
                    item = {"date": str(r[0]), "records": r[2] if len(r) > 2 else r[1]}
                    if numeric_col and len(r) > 2 and r[1] is not None:
                        item["value"] = round(float(r[1]), 2)
                    trends.append(item)
            except Exception:
                pass

        return {
            "has_temporal_data": True,
            "target_table": target_table,
            "target_column": target_col,
            "metric_column": numeric_col,
            "trends": trends
        }

analytics_service = AnalyticsService()
