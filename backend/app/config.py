from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env file."""

    OPENAI_API_KEY: str
    CHROMA_PERSIST_DIR: str = "./chroma_data"
    CORS_ORIGINS: str = "http://localhost:5173"
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
    }


settings = Settings()
