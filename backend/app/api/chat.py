from fastapi import APIRouter, HTTPException
from app.schemas.schemas import AIQuestionRequest, AIQuestionResponse
from app.services.sql_generation_service import sql_generation_service
from app.services.schema_service import schema_service

router = APIRouter(prefix="/ai", tags=["AI Agent"])

@router.post("/ask")
def ask_ai(request: AIQuestionRequest):
    """Answers natural language database questions by generating & executing safe read-only SQL."""
    try:
        res = sql_generation_service.process_natural_language_question(
            request.question,
            conversation_id=request.conversation_id
        )
        return res
    except ValueError as val_err:
        raise HTTPException(status_code=400, detail=str(val_err))
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))

@router.get("/suggestions")
def get_suggested_questions():
    """Dynamically generates natural language question prompts based on active schema."""
    try:
        schema = schema_service.get_database_schema()
        suggestions = []
        
        for tbl in schema["tables"]:
            t_name = tbl["name"]
            suggestions.append(f"Show me all records in {t_name}")
            suggestions.append(f"How many records are in {t_name}?")
            
            # Check metric columns
            for col in tbl["columns"]:
                c_name = col["name"]
                if col["semantic_type"] == "CURRENCY":
                    suggestions.append(f"What is the total {c_name} in {t_name}?")
                    suggestions.append(f"Which {t_name} has the highest {c_name}?")
                    break

        # Deduplicate & cap to 6 crisp questions
        clean_suggestions = list(dict.fromkeys(suggestions))[:6]
        if not clean_suggestions:
            clean_suggestions = ["What are the main tables in this database?", "Show total record counts."]

        return {
            "status": "success",
            "suggestions": clean_suggestions
        }
    except Exception as err:
        raise HTTPException(status_code=500, detail=str(err))
