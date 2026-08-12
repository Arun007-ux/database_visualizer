import os
from typing import List
from dotenv import load_dotenv

BACKEND_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
load_dotenv(os.path.join(BACKEND_ROOT, ".env"))


def _parse_origins(value: str | None, fallback: List[str]) -> List[str]:
    if not value:
        return fallback
    return [item.strip() for item in value.split(",") if item.strip()]


class Settings:
    PROJECT_NAME: str = "DataNova"
    API_V1_STR: str = "/api"
    DEFAULT_DB_PATH: str = os.path.join(BACKEND_ROOT, "datanova_demo.db")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "")
    LLM_API_KEY: str = os.getenv("LLM_API_KEY", "")
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "openai")
    ALLOWED_ORIGINS: List[str] = _parse_origins(
        os.getenv("ALLOWED_ORIGINS"),
        ["http://localhost:3000", "http://127.0.0.1:3000", "http://localhost:3001", "*"]
    )


settings = Settings()
