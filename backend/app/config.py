"""Application configuration loaded from environment variables."""

from functools import lru_cache
from pathlib import Path
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "StrapCheck AI"
    app_env: str = "development"
    debug: bool = True
    secret_key: str = "strapcheck-dev-secret-key-change-in-production-64chars-min"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 7
    allowed_origins: str = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"

    database_url: str = "sqlite+aiosqlite:///./strapcheck.db"

    ai_model_mode: str = "demo"
    yolo_weights_path: str = str(
        Path(__file__).resolve().parents[2] / "ai-engine" / "weights" / "helmet_yolo.onnx"
    )
    strap_classifier_weights_path: str = str(
        Path(__file__).resolve().parents[2] / "ai-engine" / "weights" / "strap_classifier.onnx"
    )
    min_confidence_threshold: float = 0.72

    mqtt_broker_host: str = "localhost"
    mqtt_broker_port: int = 1883

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins(self) -> List[str]:
        return [o.strip() for o in self.allowed_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
