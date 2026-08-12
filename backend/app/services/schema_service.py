from typing import List, Dict, Any
from sqlalchemy import inspect, text
from app.core.database import db_manager

class SchemaService:
    @staticmethod
    def get_database_schema() -> Dict[str, Any]:
        engine = db_manager.get_engine()
        db_info = db_manager.get_db_info()
        inspector = inspect(engine)
        
        table_names = inspector.get_table_names()
        tables_list = []
        total_db_rows = 0
        total_relationships = 0

        with engine.connect() as conn:
            for table_name in table_names:
                # Count rows
                try:
                    row_count = conn.execute(text(f'SELECT COUNT(*) FROM "{table_name}"')).scalar() or 0
                except Exception:
                    row_count = 0
                total_db_rows += row_count

                # Columns
                columns_raw = inspector.get_columns(table_name)
                pk_constraint = inspector.get_pk_constraint(table_name)
                primary_keys = pk_constraint.get("constrained_columns", []) if pk_constraint else []

                columns_info = []
                for col in columns_raw:
                    c_name = col["name"]
                    c_type = str(col["type"])
                    is_pk = c_name in primary_keys
                    
                    # Infer basic semantic type
                    sem = "TEXT"
                    name_lower = c_name.lower()
                    if "email" in name_lower:
                        sem = "EMAIL"
                    elif "id" in name_lower or is_pk:
                        sem = "IDENTIFIER"
                    elif "date" in name_lower or "time" in name_lower or "at" in name_lower:
                        sem = "DATETIME"
                    elif "price" in name_lower or "amount" in name_lower or "total" in name_lower or "revenue" in name_lower:
                        sem = "CURRENCY"
                    elif "count" in name_lower or "quantity" in name_lower or "rating" in name_lower:
                        sem = "NUMERIC"
                    elif "category" in name_lower or "status" in name_lower or "type" in name_lower or "city" in name_lower:
                        sem = "CATEGORY"

                    columns_info.append({
                        "name": c_name,
                        "type": c_type,
                        "nullable": col.get("nullable", True),
                        "primary_key": is_pk,
                        "unique": is_pk,
                        "semantic_type": sem
                    })

                # Foreign Keys
                fks_raw = inspector.get_foreign_keys(table_name)
                relationships = []
                for fk in fks_raw:
                    rel = {
                        "from_columns": fk["constrained_columns"],
                        "to_table": fk["referred_table"],
                        "to_columns": fk["referred_columns"]
                    }
                    relationships.append(rel)
                    total_relationships += 1

                tables_list.append({
                    "name": table_name,
                    "row_count": row_count,
                    "column_count": len(columns_info),
                    "columns": columns_info,
                    "relationships": relationships,
                    "primary_keys": primary_keys
                })

        return {
            "status": "success",
            "database": db_info["db_name"],
            "db_type": db_info["db_type"],
            "table_count": len(tables_list),
            "total_rows": total_db_rows,
            "relationships_count": total_relationships,
            "tables": tables_list
        }

    @staticmethod
    def get_relationship_graph() -> Dict[str, Any]:
        schema = SchemaService.get_database_schema()
        nodes = []
        edges = []

        tables = schema["tables"]
        for idx, tbl in enumerate(tables):
            x_pos = (idx % 3) * 340 + 50
            y_pos = (idx // 3) * 300 + 50
            
            node_columns = [
                {
                    "name": col["name"],
                    "type": col["type"],
                    "isPk": col["primary_key"],
                    "semanticType": col["semantic_type"]
                }
                for col in tbl["columns"]
            ]
            
            nodes.append({
                "id": tbl["name"],
                "type": "tableNode",
                "position": {"x": x_pos, "y": y_pos},
                "data": {
                    "label": tbl["name"],
                    "rowCount": tbl["row_count"],
                    "columns": node_columns,
                    "primaryKeys": tbl["primary_keys"]
                }
            })

            # Create edges for foreign keys
            for rel in tbl["relationships"]:
                target_table = rel["to_table"]
                from_col = ", ".join(rel["from_columns"])
                to_col = ", ".join(rel["to_columns"])
                edge_id = f"e-{tbl['name']}-{target_table}-{from_col}"
                
                edges.append({
                    "id": edge_id,
                    "source": tbl["name"],
                    "target": target_table,
                    "label": f"{from_col} → {to_col}",
                    "animated": True
                })

        return {
            "nodes": nodes,
            "edges": edges
        }

schema_service = SchemaService()
