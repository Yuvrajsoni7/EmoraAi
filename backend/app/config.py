from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="EI_", env_file=Path(__file__).resolve().parents[1] / ".env",
        extra="ignore",
    )
    api_key: SecretStr = SecretStr("")
    provider: Literal["openai", "ollama"] = "openai"
    ollama_url: str = "http://127.0.0.1:11434"
    model: str = ""
    base_url: str = "https://api.openai.com/v1"
    timeout: float = Field(default=45, gt=0, le=300)
    keep_alive: str = "2h"
    backend_access_key: SecretStr = SecretStr("")
    brave_search_key: SecretStr = SecretStr("")
