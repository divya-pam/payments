from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    STRIPE_SECRET_KEY: Optional[str] = None
    STRIPE_WEBHOOK_SECRET: Optional[str] = None
    DATABASE_URL: str = "sqlite:///./fees.db"
    FRONTEND_URL: str = "http://localhost:5173"

    class Config:
        env_file = ".env"

settings = Settings()
