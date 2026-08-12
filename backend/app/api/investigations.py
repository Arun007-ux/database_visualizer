from fastapi import APIRouter, HTTPException
from app.schemas.schemas import InvestigationRequest, ProactiveDiscoverResponse
from app.services.insight_service import insight_service
from app.services.investigation_service import investigation_service

router = APIRouter(tags=["Insights & Investigations"])

@router.get("/discover")
def discover_insights():
    """Proactively scans active database to generate statistical pattern insights."""
    try:
        insights = insight_service.discover_insights()
        return {
            "status": "success",
            "insights": insights
        }
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.post("/investigate")
def run_investigation(request: InvestigationRequest):
    """Launches multi-step autonomous investigation engine into user question."""
    try:
        return investigation_service.run_investigation(
            question=request.question,
            table_context=request.table_context
        )
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))
