"""
Router de autenticación – /api/v1/auth

Endpoints:
  POST /register          → Registro de nuevo usuario
  POST /login             → Login con email + password (JSON)
  POST /login/form        → Login con form-data (compatible con OAuth2 / Swagger)
  POST /refresh           → Renovar access token con refresh token
  GET  /me                → Perfil del usuario autenticado
  POST /forgot-password   → Solicitar enlace de recuperación
  POST /reset-password    → Cambiar contraseña con el token
"""

from fastapi import APIRouter, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_db
from app.dependencies import get_current_active_user
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    RefreshTokenRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    TokenResponse,
    UsuarioPublico,
    MessageResponse,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["Autenticación"])


# ─── Registro ─────────────────────────────────────────────────────────────────

@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Registrar nuevo usuario",
)
async def register(
    data: RegisterRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    """
    Crea una nueva cuenta de usuario (estudiante o coordinador).
    Devuelve los tokens JWT y los datos públicos del usuario creado.
    """
    return await auth_service.register_user(data, db)


# ─── Login JSON ───────────────────────────────────────────────────────────────

@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Iniciar sesión (JSON)",
)
async def login(
    data: LoginRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    """
    Autentica al usuario con email y contraseña (body JSON).
    Devuelve access token, refresh token y perfil del usuario.
    """
    return await auth_service.login_user(data, db)


# ─── Login Form (OAuth2 / Swagger UI) ─────────────────────────────────────────

@router.post(
    "/login/form",
    response_model=TokenResponse,
    summary="Iniciar sesión (Form – OAuth2)",
    include_in_schema=False,  # Oculto en docs, sólo para Swagger UI
)
async def login_form(
    form: OAuth2PasswordRequestForm = Depends(),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    """Endpoint form-data para el flujo OAuth2 de Swagger UI."""
    return await auth_service.login_user(
        LoginRequest(identificador=form.username, password=form.password),
        db,
    )


# ─── Refresh Token ────────────────────────────────────────────────────────────

@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Renovar access token",
)
async def refresh_token(
    data: RefreshTokenRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    """
    Usa el refresh token para obtener un nuevo par de tokens.
    El cliente debe llamar a este endpoint antes de que expire el access token.
    """
    return await auth_service.refresh_access_token(data.refresh_token, db)


# ─── Perfil del usuario actual ────────────────────────────────────────────────

@router.get(
    "/me",
    response_model=UsuarioPublico,
    summary="Perfil del usuario autenticado",
)
async def me(
    current_user: UsuarioPublico = Depends(get_current_active_user),
) -> UsuarioPublico:
    """
    Devuelve los datos públicos del usuario que envía el Bearer token.
    Requiere: Authorization: Bearer <access_token>
    """
    return current_user


# ─── Recuperación de contraseña ───────────────────────────────────────────────

@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    summary="Solicitar recuperación de contraseña",
)
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> MessageResponse:
    """
    Genera un token de recuperación y (en producción) envía un correo.
    La respuesta es siempre la misma para no revelar si el email existe.
    """
    result = await auth_service.request_password_reset(data.email, db)
    return MessageResponse(message=result["message"])


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Cambiar contraseña con token de recuperación",
)
async def reset_password(
    data: ResetPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> MessageResponse:
    """
    Establece una nueva contraseña usando el token recibido por email.
    El token expira en 2 horas y sólo puede usarse una vez.
    """
    result = await auth_service.reset_password(data.token, data.nueva_password, db)
    return MessageResponse(message=result["message"])
