from fastapi import APIRouter, HTTPException, Query
from app.services.analytics_service import analytics_service
from app.services.schema_service import schema_service

router = APIRouter(prefix="/analytics", tags=["Analytics & Health"])

@router.get("/overview")
def get_analytics_overview():
    """Returns high level Observatory metrics (tables, total records, relationships, health score)."""
    try:
        schema = schema_service.get_database_schema()
        health = analytics_service.get_health_score()
        return {
            "status": "success",
            "database_name": schema["database"],
            "db_type": schema["db_type"],
            "table_count": schema["table_count"],
            "total_rows": schema["total_rows"],
            "relationships_count": schema["relationships_count"],
            "health_score": health["overall_score"],
            "health_breakdown": health
        }
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/health")
def get_database_health():
    """Returns detailed Database Health Score & issue checklist."""
    try:
        return analytics_service.get_health_score()
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/dna")
def get_data_dna():
    """Returns semantic profile of the database (detected domain, core entities, dimensions, metrics, temporal columns)."""
    try:
        return analytics_service.get_data_dna()
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/trends")
def get_temporal_trends(time_range: str = Query("30d")):
    """Returns Time Machine temporal trends across date/time columns in database."""
    try:
        return analytics_service.get_time_machine_trends(time_range=time_range)
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))
