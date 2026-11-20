"""
Configuración central de la aplicación.
Lee todas las variables de entorno desde el archivo .env.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict
from functools import lru_cache


class Settings(BaseSettings):
    # MongoDB
    mongo_uri: str = "mongodb://localhost:27017"
    mongo_db_name: str = "GestionJustificantes"
    mongo_max_pool_size: int = 100
    mongo_min_pool_size: int = 10

    # JWT
    secret_key: str = "CAMBIA_ESTA_CLAVE"
    algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    refresh_token_expire_days: int = 7

    # App
    app_env: str = "development"
    cors_origins: str = "http://localhost:5173"
    frontend_url: str = "http://localhost:5173"
    public_base_path: str = ""  # Ej. "/sijaf" cuando se despliega en https://apps.cualtos.udg.mx/sijaf

    # Rate Limiting
    rate_limit_enabled: bool = True
    rate_limit_login_per_minute: int = 15
    rate_limit_api_per_minute: int = 600

    # SMTP (opcional; si no se configura, los códigos se muestran en consola en desarrollo)
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = ""
    smtp_use_tls: bool = True

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings: Settings = get_settings()
