from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    model_path: str = "models/house_price.pkl"
    locations_path: str = "models/locations.json"

    cors_origins_raw: str = "http://localhost:5173"

    log_level: str = "INFO"

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins_raw.split(",") if origin.strip()]

    @property
    def model_path_resolved(self) -> Path:
        return Path(self.model_path)

    @property
    def locations_path_resolved(self) -> Path:
        return Path(self.locations_path)


settings = Settings()
