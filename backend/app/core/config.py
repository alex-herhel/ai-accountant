from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg://accountant:accountant@localhost:5432/accountant"
    jwt_secret: str = ""
    access_token_minutes: int = 15
    documents_dir: Path = BACKEND_DIR / "storage" / "documents"
    anthropic_api_key: SecretStr = SecretStr("")
    extraction_model: str = "claude-haiku-5-5"

    model_config = SettingsConfigDict(env_file=".env", env_prefix="AI_ACCOUNTANT_", extra="ignore")


settings = Settings()
