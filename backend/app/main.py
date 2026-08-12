from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import db_manager
from app.api import database, chat, analytics, investigations

app = FastAPI(
    title="DataNova API",
    description="Autonomous Database Intelligence Platform API",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(database.router)
app.include_router(chat.router)
app.include_router(analytics.router)
app.include_router(investigations.router)

@app.get("/")
def root():
    db_info = db_manager.get_db_info()
    return {
        "status": "success",
        "app": "DataNova Platform",
        "version": "1.0.0",
        "active_database": db_info["db_name"],
        "db_type": db_info["db_type"],
        "is_demo": db_info["is_demo"]
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
