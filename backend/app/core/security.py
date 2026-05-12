"""
Utilidades para manejo de tokens JWT.
- Generación de access token y refresh token
- Verificación y decodificación
"""

from datetime import datetime, timedelta, timezone
from typing import Any

from jose import JWTError, jwt

from app.core.config import settings


def _now_utc() -> datetime:
    return datetime.now(timezone.utc)


# ─── Access Token ─────────────────────────────────────────────────────────────

def create_access_token(data: dict[str, Any]) -> str:
    """Crea un JWT de corta duración (access token)."""
    payload = data.copy()
    expire = _now_utc() + timedelta(minutes=settings.access_token_expire_minutes)
    payload.update({"exp": expire, "type": "access"})
    return jwt.encode(payload, settings.secret_key, algorithm=settings.algorithm)


# ─── Refresh Token ────────────────────────────────────────────────────────────

def create_refresh_token(data: dict[str, Any]) -> str:
    """Crea un JWT de larga duración (refresh token)."""
    payload = data.copy()
    expire = _now_utc() + timedelta(days=settings.refresh_token_expire_days)
    payload.update({"exp": expire, "type": "refresh"})
    return jwt.encode(payload, settings.secret_key, algorithm=settings.algorithm)


# ─── Verificación ─────────────────────────────────────────────────────────────

def decode_token(token: str) -> dict[str, Any]:
    """
    Decodifica y valida un JWT.
    Lanza JWTError si el token es inválido o expiró.
    """
    return jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])


def verify_access_token(token: str) -> dict[str, Any]:
    payload = decode_token(token)
    if payload.get("type") != "access":
        raise JWTError("Token type inválido.")
    return payload


def verify_refresh_token(token: str) -> dict[str, Any]:
    payload = decode_token(token)
    if payload.get("type") != "refresh":
        raise JWTError("Token type inválido.")
    return payload
