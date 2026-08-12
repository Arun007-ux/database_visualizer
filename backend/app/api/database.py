from fastapi import APIRouter, HTTPException, Query
from typing import Optional
from sqlalchemy import text, inspect
from app.core.database import db_manager
from app.schemas.schemas import ConnectRequest, DatabaseDiscoverResponse, TableProfileResponse, DatabaseGraphResponse
from app.services.schema_service import schema_service
from app.services.profiling_service import profiling_service
from app.services.summary_service import summary_service

router = APIRouter(prefix="/database", tags=["Database"])

@router.post("/connect")
def connect_database(request: ConnectRequest):
    """Connects DataNova to an arbitrary database engine (SQLite, Postgres, MySQL)."""
    try:
        res = db_manager.connect_custom_database(
            db_type=request.db_type,
            host=request.host,
            port=request.port,
            database=request.database,
            username=request.username,
            password=request.password,
            path=request.path,
            ssl=request.ssl
        )
        return res
    except Exception as err:
        raise HTTPException(status_code=400, detail=str(err))

@router.get("/discover")
def discover_database():
    """Inspects the schema, tables, columns, row counts, and foreign key relationships."""
    try:
        return schema_service.get_database_schema()
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/tables")
def get_tables():
    """Returns list of table names in active database."""
    try:
        schema = schema_service.get_database_schema()
        return {
            "table_count": schema["table_count"],
            "tables": [t["name"] for t in schema["tables"]]
        }
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/table/{table_name}")
def get_table_data(
    table_name: str,
    page: int = Query(1, ge=1),
    page_size: int = Query(50, ge=1, le=500),
    search: Optional[str] = None
):
    """Server-side paginated table row viewer with search."""
    try:
        engine = db_manager.get_engine()
        inspector = inspect(engine)
        if table_name not in inspector.get_table_names():
            raise HTTPException(status_code=404, detail=f"Table '{table_name}' not found.")

        offset = (page - 1) * page_size

        with engine.connect() as conn:
            columns = [col["name"] for col in inspect(engine).get_columns(table_name)]
            if search:
                clauses = [f'"{column}" LIKE :search_term' for column in columns]
                where_clause = " OR ".join(clauses)
                count_q = text(f'SELECT COUNT(*) FROM "{table_name}" WHERE {where_clause}')
                rows_q = text(f'SELECT * FROM "{table_name}" WHERE {where_clause} LIMIT :limit OFFSET :offset')
                search_term = f"%{search}%"
                total_rows = conn.execute(count_q, {"search_term": search_term}).scalar() or 0
                rows_res = conn.execute(rows_q, {"search_term": search_term, "limit": page_size, "offset": offset}).fetchall()
            else:
                total_q = text(f'SELECT COUNT(*) FROM "{table_name}"')
                total_rows = conn.execute(total_q).scalar() or 0
                q_str = f'SELECT * FROM "{table_name}" LIMIT :limit OFFSET :offset'
                rows_res = conn.execute(text(q_str), {"limit": page_size, "offset": offset}).fetchall()
            
            rows_data = []
            if rows_res:
                keys = list(rows_res[0]._mapping.keys())
                for r in rows_res:
                    rows_data.append(dict(zip(keys, r)))

        total_pages = (total_rows + page_size - 1) // page_size if page_size else 1

        return {
            "table": table_name,
            "page": page,
            "page_size": page_size,
            "total_rows": total_rows,
            "total_pages": total_pages,
            "rows": rows_data
        }
    except HTTPException:
        raise
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/table/{table_name}/profile")
def get_table_profile(table_name: str):
    """Returns statistical profiling for columns in specified table."""
    try:
        return profiling_service.profile_table(table_name)
    except ValueError as val_err:
        raise HTTPException(status_code=404, detail=str(val_err))
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/summary")
def get_database_summary():
    """Returns an AI-style narrative summary of the active database."""
    try:
        return summary_service.build_database_summary()
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/graph")
def get_database_graph():
    """Generates React Flow interactive node & edge graph structure."""
    try:
        return schema_service.get_relationship_graph()
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))
