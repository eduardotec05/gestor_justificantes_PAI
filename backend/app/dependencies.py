"""
Dependencias reutilizables de FastAPI.

Uso en endpoints:
    current_user: UsuarioPublico = Depends(get_current_active_user)
    admin_user:   UsuarioPublico = Depends(require_admin)
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_db
from app.schemas.auth import UsuarioPublico
from app.services.auth_service import get_current_user

# El tokenUrl apunta al endpoint de login (usado por Swagger UI)
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login/form")


# ─── Usuario autenticado (cualquier rol) ──────────────────────────────────────

async def get_current_active_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> UsuarioPublico:
    """Extrae y valida el usuario del Bearer token."""
    return await get_current_user(token, db)


# ─── Sólo coordinadores y administradores ────────────────────────────────────

async def require_coordinador_or_admin(
    current_user: UsuarioPublico = Depends(get_current_active_user),
) -> UsuarioPublico:
    if current_user.rol not in ("coordinador", "admin"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requiere rol de coordinador o administrador.",
        )
    return current_user


# ─── Sólo administradores ────────────────────────────────────────────────────

async def require_admin(
    current_user: UsuarioPublico = Depends(get_current_active_user),
) -> UsuarioPublico:
    if current_user.rol != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Se requiere rol de administrador.",
        )
    return current_user
