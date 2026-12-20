from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://accountant:accountant@localhost:5432/accountant"
    jwt_secret: str = ""
    access_token_minutes: int = 15
    documents_dir: Path = Path(__file__).resolve().parents[1] / "storage" / "documents"

    model_config = SettingsConfigDict(env_file=".env", env_prefix="AI_ACCOUNTANT_", extra="ignore")


settings = Settings()
