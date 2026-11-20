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

from fastapi import APIRouter, Depends, status, UploadFile, File, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from motor.motor_asyncio import AsyncIOMotorDatabase
import os, shutil, uuid

from app.core.database import get_db
from app.dependencies import get_current_active_user
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    VerifyRegistrationRequest,
    ResendVerificationRequest,
    RegisterPendingResponse,
    RefreshTokenRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    TokenResponse,
    UsuarioPublico,
    MessageResponse,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["Autenticación"])


# ─── Registro y Verificación ──────────────────────────────────────────────────

@router.post(
    "/register",
    response_model=RegisterPendingResponse,
    status_code=status.HTTP_200_OK,
    summary="Iniciar registro y enviar código de verificación",
)
async def register(
    data: RegisterRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> RegisterPendingResponse:
    """
    Valida disponibilidad del correo y código, y envía un código de
    verificación de 6 dígitos al correo proporcionado.
    """
    return await auth_service.initiate_registration(data, db)


@router.post(
    "/verify-registration",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Verificar código y completar registro",
)
async def verify_registration(
    data: VerifyRegistrationRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> TokenResponse:
    """
    Verifica el código de 6 dígitos enviado al correo, crea la cuenta
    y devuelve los tokens JWT y el perfil del usuario.
    """
    return await auth_service.verify_registration(data, db)


@router.post(
    "/resend-verification",
    response_model=RegisterPendingResponse,
    status_code=status.HTTP_200_OK,
    summary="Reenviar código de verificación",
)
async def resend_verification(
    data: ResendVerificationRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> RegisterPendingResponse:
    """Reenvía un nuevo código de 6 dígitos al correo pendiente de registro."""
    return await auth_service.resend_verification_code(data.email, db)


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


# ─── Subir foto de perfil ───────────────────────────────────────────────────────────────

@router.post(
    "/upload-avatar",
    response_model=UsuarioPublico,
    summary="Subir o actualizar foto de perfil",
)
async def upload_avatar(
    file: UploadFile = File(...),
    current_user: UsuarioPublico = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> UsuarioPublico:
    """
    Sube una imagen como foto de perfil del usuario autenticado.
    El archivo se guarda en uploads/avatars/ con un nombre único.
    Actualiza el campo foto_perfil en la base de datos.
    """
    # Validar que sea imagen y formato permitido (prevenir XSS con SVG)
    allowed_avatar_mimes = {"image/jpeg", "image/png", "image/webp"}
    allowed_avatar_exts = {".jpg", ".jpeg", ".png", ".webp"}
    ext = os.path.splitext(file.filename or "avatar")[1].lower() or ".jpg"
    if file.content_type not in allowed_avatar_mimes or ext not in allowed_avatar_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo debe ser una imagen válida (JPG, PNG o WEBP).",
        )

    content_bytes = await file.read()
    max_avatar_bytes = 2 * 1024 * 1024  # 2 MB
    if len(content_bytes) > max_avatar_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="La imagen de perfil no puede superar los 2 MB.",
        )

    # Validar magic bytes de imagen
    is_valid_image = (
        content_bytes.startswith(b"\xff\xd8\xff")  # JPEG
        or content_bytes.startswith(b"\x89PNG\r\n\x1a\n")  # PNG
        or (content_bytes.startswith(b"RIFF") and content_bytes[8:12] == b"WEBP")  # WEBP
    )
    if not is_valid_image:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El contenido del archivo no corresponde a una imagen válida.",
        )

    # Crear directorio si no existe
    avatars_dir = "uploads/avatars"
    os.makedirs(avatars_dir, exist_ok=True)

    # Borrar avatar anterior si existía
    col = db["usuarios"]
    from bson import ObjectId
    doc = await col.find_one({"_id": ObjectId(current_user.id)})
    if doc and doc.get("foto_perfil"):
        old_path = os.path.join(avatars_dir, os.path.basename(doc["foto_perfil"]))
        if os.path.exists(old_path):
            os.remove(old_path)

    # Generar nombre único sanitizado para el archivo
    filename = f"{current_user.id}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = os.path.join(avatars_dir, filename)

    # Guardar el archivo
    with open(file_path, "wb") as buffer:
        buffer.write(content_bytes)

    # Actualizar la base de datos
    await col.update_one(
        {"_id": ObjectId(current_user.id)},
        {"$set": {"foto_perfil": filename}},
    )

    # Devolver usuario actualizado
    updated_doc = await col.find_one({"_id": ObjectId(current_user.id)})
    from app.services.auth_service import _usuario_to_public
    return _usuario_to_public(updated_doc)


# ─── Recuperación de contraseña ───────────────────────────────────────────────

@router.post(
    "/forgot-password",
    summary="Solicitar recuperación de contraseña",
)
async def forgot_password(
    data: ForgotPasswordRequest,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """
    Genera un token de recuperación y envía el correo con el enlace.
    La respuesta es genérica para no revelar si el usuario existe.
    En desarrollo incluye información de depuración (_dev_reset_url).
    """
    return await auth_service.request_password_reset(data.email, db)


@router.get(
    "/verify-reset-token",
    summary="Verificar validez de token de recuperación",
)
async def verify_reset_token(
    token: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    """Verifica si el token para restablecer contraseña es válido y vigente."""
    return await auth_service.verify_password_reset_token(token, db)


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
