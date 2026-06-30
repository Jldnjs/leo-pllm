from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):

    DATABASE_URL:str = "postgresql://postgres:temp@localhost:5432/leopard_db"

    OLLAMA_URL:str = "http://location:111434/api/chat"
    OLLAMA_MODEL:str=" gemma4:31b-cloud"

    SECRET_KEY: str = "leo-pllm-secret-key-abcde"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()