"""
Servicio de autenticación.
Contiene toda la lógica de negocio para:
  - Registro de usuarios
  - Login con email y contraseña
  - Renovación de tokens (refresh)
  - Recuperación / reset de contraseña
  - Obtención del usuario autenticado
"""

from datetime import datetime, timezone, timedelta
import secrets

from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
import bcrypt

from app.core.security import (
    create_access_token,
    create_refresh_token,
    verify_refresh_token,
    decode_token,
)
from app.models.usuario import UsuarioInDB
from app.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    UsuarioPublico,
    TokenResponse,
)

# ─── Contexto de hashing ──────────────────────────────────────────────────────

def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))


# ─── Helpers internos ─────────────────────────────────────────────────────────

def _usuario_to_public(doc: dict) -> UsuarioPublico:
    """Convierte un documento MongoDB a UsuarioPublico."""
    # Construir la URL completa del avatar si existe
    foto = doc.get("foto_perfil")
    foto_url = f"http://localhost:8000/uploads/avatars/{foto}" if foto else None
    return UsuarioPublico(
        id=str(doc["_id"]),
        codigo_estudiante=doc["codigo_estudiante"],
        nombre=doc["nombre"],
        apellidos=doc.get("apellidos"),
        email=doc["email"],
        rol=doc["rol"],
        carrera=doc.get("carrera"),
        zona_horaria=doc.get("zona_horaria"),
        activo=doc.get("activo", True),
        creado_en=doc.get("creado_en"),
        foto_perfil=foto_url,
    )


def _build_tokens(user_id: str, rol: str) -> dict:
    payload = {"sub": user_id, "rol": rol}
    return {
        "access_token": create_access_token(payload),
        "refresh_token": create_refresh_token(payload),
    }


# ──────────────────────────────────────────────────────────────────────────────
# REGISTRO
# ──────────────────────────────────────────────────────────────────────────────

async def register_user(data: RegisterRequest, db: AsyncIOMotorDatabase) -> TokenResponse:
    col = db["usuarios"]

    # 1. Verificar email único
    if await col.find_one({"email": data.email}):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta con este correo electrónico.",
        )

    # 2. Verificar código de estudiante único
    if await col.find_one({"codigo_estudiante": data.codigo_estudiante}):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El código de estudiante ya está registrado.",
        )

    # 3. Construir documento
    nuevo_usuario = {
        "codigo_estudiante": data.codigo_estudiante,
        "nombre": data.nombre,
        "apellidos": data.apellidos,
        "email": data.email,
        "password": hash_password(data.password),
        "rol": data.rol,
        "carrera": data.carrera,
        "zona_horaria": data.zona_horaria,
        "activo": True,
        "creado_en": datetime.now(timezone.utc),
    }

    result = await col.insert_one(nuevo_usuario)
    nuevo_usuario["_id"] = result.inserted_id

    tokens = _build_tokens(str(result.inserted_id), data.rol)
    return TokenResponse(
        **tokens,
        usuario=_usuario_to_public(nuevo_usuario),
    )


# ──────────────────────────────────────────────────────────────────────────────
# LOGIN
# ──────────────────────────────────────────────────────────────────────────────

async def login_user(data: LoginRequest, db: AsyncIOMotorDatabase) -> TokenResponse:
    col = db["usuarios"]

    # 1. Buscar usuario por email o código
    doc = await col.find_one({
        "$or": [
            {"email": data.identificador},
            {"codigo_estudiante": data.identificador}
        ]
    })
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 2. Verificar contraseña
    if not verify_password(data.password, doc["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 3. Verificar cuenta activa
    if not doc.get("activo", True):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="La cuenta está desactivada. Contacta al administrador.",
        )

    tokens = _build_tokens(str(doc["_id"]), doc["rol"])
    return TokenResponse(
        **tokens,
        usuario=_usuario_to_public(doc),
    )


# ──────────────────────────────────────────────────────────────────────────────
# REFRESH TOKEN
# ──────────────────────────────────────────────────────────────────────────────

async def refresh_access_token(refresh_token: str, db: AsyncIOMotorDatabase) -> TokenResponse:
    from jose import JWTError

    try:
        payload = verify_refresh_token(refresh_token)
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Refresh token inválido o expirado.",
        )

    user_id = payload.get("sub")
    col = db["usuarios"]
    doc = await col.find_one({"_id": ObjectId(user_id)})

    if not doc or not doc.get("activo", True):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario no encontrado o desactivado.",
        )

    tokens = _build_tokens(str(doc["_id"]), doc["rol"])
    return TokenResponse(**tokens, usuario=_usuario_to_public(doc))


# ──────────────────────────────────────────────────────────────────────────────
# USUARIO ACTUAL (para dependencias de FastAPI)
# ──────────────────────────────────────────────────────────────────────────────

async def get_current_user(token: str, db: AsyncIOMotorDatabase) -> UsuarioPublico:
    from jose import JWTError

    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="No se pudo validar las credenciales.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = decode_token(token)
        if payload.get("type") != "access":
            raise credentials_exception
        user_id: str = payload.get("sub")
        if user_id is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    doc = await db["usuarios"].find_one({"_id": ObjectId(user_id)})
    if not doc:
        raise credentials_exception
    if not doc.get("activo", True):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Cuenta desactivada.")

    return _usuario_to_public(doc)


# ──────────────────────────────────────────────────────────────────────────────
# RECUPERACIÓN DE CONTRASEÑA
# ──────────────────────────────────────────────────────────────────────────────

async def request_password_reset(email: str, db: AsyncIOMotorDatabase) -> dict:
    """
    Genera y persiste un token de recuperación.
    En producción, aquí enviarías el email con el link.
    Devuelve el token para que el endpoint lo retorne en desarrollo.
    """
    col_usuarios = db["usuarios"]
    col_recovery = db["recuperacion_password"]

    doc = await col_usuarios.find_one({"email": email})
    # Respuesta genérica para no revelar si el email existe
    if not doc:
        return {"message": "Si el correo existe, recibirás un enlace de recuperación."}

    token = secrets.token_urlsafe(48)
    expiracion = datetime.now(timezone.utc) + timedelta(hours=2)

    await col_recovery.insert_one(
        {
            "usuario_id": doc["_id"],
            "token": token,
            "expiracion": expiracion,
            "usado": False,
        }
    )

    # TODO: Enviar email real con el token
    return {
        "message": "Si el correo existe, recibirás un enlace de recuperación.",
        # Sólo en DEV — quitar en producción:
        "_dev_token": token,
    }


async def reset_password(token: str, nueva_password: str, db: AsyncIOMotorDatabase) -> dict:
    col_recovery = db["recuperacion_password"]
    col_usuarios = db["usuarios"]

    record = await col_recovery.find_one({"token": token, "usado": False})
    if not record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Token inválido o ya utilizado.",
        )

    if record["expiracion"].replace(tzinfo=timezone.utc) < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El token ha expirado. Solicita uno nuevo.",
        )

    hashed = hash_password(nueva_password)
    await col_usuarios.update_one(
        {"_id": record["usuario_id"]},
        {"$set": {"password": hashed}},
    )
    await col_recovery.update_one(
        {"_id": record["_id"]},
        {"$set": {"usado": True}},
    )

    return {"message": "Contraseña actualizada correctamente."}
