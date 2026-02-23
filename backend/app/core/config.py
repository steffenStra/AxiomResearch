from pathlib import Path
from pydantic_settings import BaseSettings

ENV_FILE = Path(__file__).parents[2] / ".env"

class Settings(BaseSettings):
    postgres_user: str
    postgres_password: str
    postgres_db: str
    postgres_host: str = "localhost"
    postgres_port: int = 5432
    data_dir: str = "./data"

    openrouter_api_key: str
    openrouter_model: str = "anthropic/claude-3.5-sonnet"
    openrouter_embedding_model: str = "openai/text-embedding-3-small"

    @property
    def database_url(self) -> str:
        return f"postgresql+asyncpg://{self.postgres_user}:{self.postgres_password}@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"

    model_config = {
        "env_file": str(ENV_FILE),
        "env_file_encoding": "utf-8",
    }

settings = Settings()