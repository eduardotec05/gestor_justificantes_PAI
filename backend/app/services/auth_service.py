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
import asyncio
import secrets

from bson import ObjectId
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from pymongo.errors import DuplicateKeyError
import bcrypt

from app.core.config import settings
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
    VerifyRegistrationRequest,
    RegisterPendingResponse,
    UsuarioPublico,
    TokenResponse,
)
from app.services.email_service import send_verification_email, send_password_reset_email
from app.services.audit_service import log_audit_event

# ─── Contexto de hashing ──────────────────────────────────────────────────────

def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')


def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))


async def hash_password_async(plain: str) -> str:
    return await asyncio.to_thread(hash_password, plain)


async def verify_password_async(plain: str, hashed: str) -> bool:
    return await asyncio.to_thread(verify_password, plain, hashed)


# ─── Helpers internos ─────────────────────────────────────────────────────────

def _to_db_rol(rol: str) -> str:
    """Convierte el rol de entrada al enum requerido por el validador $jsonSchema de SIJAF."""
    r = (rol or "estudiante").strip().upper()
    if r in ("ESTUDIANTE", "ALUMNO"):
        return "ALUMNO"
    if r == "COORDINADOR":
        return "COORDINADOR"
    if r == "ADMIN":
        return "ADMIN"
    return "ALUMNO"


def _to_api_rol(rol: str) -> str:
    """Convierte el rol almacenado en MongoDB al formato esperado por el API y Frontend."""
    r = (rol or "estudiante").strip().upper()
    if r in ("ALUMNO", "ESTUDIANTE"):
        return "estudiante"
    if r == "COORDINADOR":
        return "coordinador"
    if r == "ADMIN":
        return "admin"
    return "estudiante"


def _usuario_to_public(doc: dict) -> UsuarioPublico:
    """Convierte un documento MongoDB (formato SIJAF o legacy) a UsuarioPublico."""
    foto = doc.get("foto_perfil")
    base_prefix = settings.public_base_path.rstrip("/")
    foto_url = f"{base_prefix}/uploads/avatars/{foto}" if foto else None

    perfil_al = doc.get("perfil_alumno") if isinstance(doc.get("perfil_alumno"), dict) else {}
    perfil_co = doc.get("perfil_coordinador") if isinstance(doc.get("perfil_coordinador"), dict) else {}

    codigo = (
        doc.get("codigo_estudiante")
        or perfil_al.get("codigo_estudiante")
        or perfil_co.get("codigo_coordinador")
        or "S/C"
    )
    nombre = (
        doc.get("nombre")
        or perfil_al.get("nombre_completo")
        or perfil_co.get("nombre_completo")
        or "Usuario"
    )
    apellidos = doc.get("apellidos")
    email = doc.get("email") or doc.get("correo_institucional")
    rol = _to_api_rol(doc.get("rol", "estudiante"))
    carrera = (
        doc.get("carrera")
        or perfil_al.get("nombre_carrera")
        or perfil_al.get("clave_carrera")
        or perfil_co.get("clave_carrera")
    )
    creado_en = doc.get("creado_en") or doc.get("fecha_registro")

    return UsuarioPublico(
        id=str(doc["_id"]),
        codigo_estudiante=codigo,
        nombre=nombre,
        apellidos=apellidos,
        email=email,
        rol=rol,
        carrera=carrera,
        zona_horaria=doc.get("zona_horaria"),
        activo=doc.get("activo", True),
        creado_en=creado_en,
        foto_perfil=foto_url,
    )


def _build_tokens(user_id: str, rol: str) -> dict:
    payload = {"sub": user_id, "rol": _to_api_rol(rol)}
    return {
        "access_token": create_access_token(payload),
        "refresh_token": create_refresh_token(payload),
    }


# ──────────────────────────────────────────────────────────────────────────────
# REGISTRO Y VERIFICACIÓN POR CORREO
# ──────────────────────────────────────────────────────────────────────────────

async def _validate_unique_registration(
    email: str,
    codigo_estudiante: str,
    db: AsyncIOMotorDatabase,
) -> None:
    col = db["usuarios"]

    if await col.find_one({
        "$or": [
            {"email": email},
            {"correo_institucional": email},
        ]
    }):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe una cuenta con este correo electrónico.",
        )

    if await col.find_one({
        "$or": [
            {"codigo_estudiante": codigo_estudiante},
            {"perfil_alumno.codigo_estudiante": codigo_estudiante},
            {"perfil_coordinador.codigo_coordinador": codigo_estudiante},
        ]
    }):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El código de estudiante ya está registrado.",
        )


async def _create_user_and_tokens(
    *,
    codigo_estudiante: str,
    nombre: str,
    apellidos: str | None,
    email: str,
    hashed_pwd: str,
    rol: str,
    carrera: str | None,
    zona_horaria: str | None,
    db: AsyncIOMotorDatabase,
) -> TokenResponse:
    col = db["usuarios"]
    now = datetime.now(timezone.utc)
    db_rol = _to_db_rol(rol)
    api_rol = _to_api_rol(rol)
    nombre_completo = f"{nombre} {apellidos}".strip() if apellidos else nombre

    carrera_doc = None
    if carrera:
        carrera_doc = await db["carreras"].find_one({
            "$or": [
                {"nombre_carrera": carrera},
                {"clave_carrera": carrera},
            ]
        })
    clave_carrera = carrera_doc["clave_carrera"] if carrera_doc else (carrera or "S/C")
    nombre_carrera = carrera_doc["nombre_carrera"] if carrera_doc else (carrera or "Sin especificar")

    nuevo_usuario = {
        "correo_institucional": email,
        "contrasena_hash": hashed_pwd,
        "rol": db_rol,
        "activo": True,
        "fecha_registro": now,
        "ultimo_login": now,
        "codigo_estudiante": codigo_estudiante,
        "nombre": nombre,
        "apellidos": apellidos,
        "email": email,
        "password": hashed_pwd,
        "carrera": nombre_carrera if carrera else None,
        "zona_horaria": zona_horaria,
        "creado_en": now,
    }

    if db_rol == "ALUMNO":
        perfil_alumno = {
            "codigo_estudiante": codigo_estudiante,
            "nombre_completo": nombre_completo,
            "clave_carrera": clave_carrera,
            "nombre_carrera": nombre_carrera,
            "ciclo_ingreso": f"{now.year}{'A' if now.month <= 6 else 'B'}",
            "total_dias_justificados_acumulados": 0,
        }
        if carrera_doc and carrera_doc.get("_id"):
            perfil_alumno["id_carrera"] = carrera_doc["_id"]
        nuevo_usuario["perfil_alumno"] = perfil_alumno
    elif db_rol == "COORDINADOR":
        perfil_coordinador = {
            "codigo_coordinador": codigo_estudiante,
            "nombre_completo": nombre_completo,
            "clave_carrera": clave_carrera,
            "departamento": (
                carrera_doc["division_departamento"]
                if carrera_doc and carrera_doc.get("division_departamento")
                else "Departamento Académico"
            ),
        }
        if carrera_doc and carrera_doc.get("_id"):
            perfil_coordinador["id_carrera_asignada"] = carrera_doc["_id"]
        nuevo_usuario["perfil_coordinador"] = perfil_coordinador

    try:
        result = await col.insert_one(nuevo_usuario)
    except DuplicateKeyError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El correo electrónico o el código de estudiante ya está registrado.",
        )

    nuevo_usuario["_id"] = result.inserted_id
    tokens = _build_tokens(str(result.inserted_id), api_rol)
    return TokenResponse(
        **tokens,
        usuario=_usuario_to_public(nuevo_usuario),
    )


async def initiate_registration(data: RegisterRequest, db: AsyncIOMotorDatabase) -> RegisterPendingResponse:
    await _validate_unique_registration(data.email, data.codigo_estudiante, db)

    code = f"{secrets.randbelow(1000000):06d}"
    now = datetime.now(timezone.utc)
    expiracion = now + timedelta(minutes=15)

    hashed_pwd = await hash_password_async(data.password)

    await db["verificaciones_registro"].update_one(
        {"email": data.email},
        {
            "$set": {
                "email": data.email,
                "codigo": code,
                "expiracion": expiracion,
                "intentos": 0,
                "creado_en": now,
                "datos_registro": {
                    "codigo_estudiante": data.codigo_estudiante,
                    "nombre": data.nombre,
                    "apellidos": data.apellidos,
                    "email": data.email,
                    "hashed_pwd": hashed_pwd,
                    "rol": data.rol,
                    "carrera": data.carrera,
                    "zona_horaria": data.zona_horaria,
                },
            }
        },
        upsert=True,
    )

    try:
        sent = await send_verification_email(data.email, data.nombre, code)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="No se pudo enviar el correo de verificación. Verifica la configuración SMTP.",
        )

    return RegisterPendingResponse(
        message="Hemos enviado un código de verificación de 6 dígitos a tu correo electrónico.",
        email=data.email,
        requires_verification=True,
        dev_code=code if (not sent and (settings.app_env == "development" or not settings.smtp_host)) else None,
    )


async def verify_registration(data: VerifyRegistrationRequest, db: AsyncIOMotorDatabase) -> TokenResponse:
    col_verif = db["verificaciones_registro"]
    record = await col_verif.find_one({"email": data.email})

    if not record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No hay un registro pendiente para este correo o el código ha expirado.",
        )

    now = datetime.now(timezone.utc)
    expiracion = record["expiracion"]
    if expiracion.tzinfo is None:
        expiracion = expiracion.replace(tzinfo=timezone.utc)

    if expiracion < now:
        await col_verif.delete_one({"_id": record["_id"]})
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El código de verificación ha expirado. Solicita uno nuevo.",
        )

    if record.get("intentos", 0) >= 5:
        await col_verif.delete_one({"_id": record["_id"]})
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Demasiados intentos fallidos. Por favor inicia el registro nuevamente.",
        )

    if record.get("codigo") != data.codigo:
        await col_verif.update_one({"_id": record["_id"]}, {"$inc": {"intentos": 1}})
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Código de verificación incorrecto.",
        )

    datos = record["datos_registro"]
    await _validate_unique_registration(datos["email"], datos["codigo_estudiante"], db)

    token_response = await _create_user_and_tokens(
        codigo_estudiante=datos["codigo_estudiante"],
        nombre=datos["nombre"],
        apellidos=datos.get("apellidos"),
        email=datos["email"],
        hashed_pwd=datos["hashed_pwd"],
        rol=datos["rol"],
        carrera=datos.get("carrera"),
        zona_horaria=datos.get("zona_horaria"),
        db=db,
    )

    await col_verif.delete_one({"_id": record["_id"]})
    return token_response


async def resend_verification_code(email: str, db: AsyncIOMotorDatabase) -> RegisterPendingResponse:
    col_verif = db["verificaciones_registro"]
    record = await col_verif.find_one({"email": email})

    if not record:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No existe un registro pendiente para este correo electrónico.",
        )

    code = f"{secrets.randbelow(1000000):06d}"
    now = datetime.now(timezone.utc)
    expiracion = now + timedelta(minutes=15)

    await col_verif.update_one(
        {"_id": record["_id"]},
        {"$set": {"codigo": code, "expiracion": expiracion, "intentos": 0}},
    )

    nombre = record["datos_registro"].get("nombre", "Usuario")
    try:
        sent = await send_verification_email(email, nombre, code)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="No se pudo reenviar el correo de verificación.",
        )

    return RegisterPendingResponse(
        message="Hemos reenviado un nuevo código de verificación a tu correo electrónico.",
        email=email,
        requires_verification=True,
        dev_code=code if (not sent and (settings.app_env == "development" or not settings.smtp_host)) else None,
    )


async def register_user(data: RegisterRequest, db: AsyncIOMotorDatabase) -> TokenResponse:
    await _validate_unique_registration(data.email, data.codigo_estudiante, db)
    hashed_pwd = await hash_password_async(data.password)
    return await _create_user_and_tokens(
        codigo_estudiante=data.codigo_estudiante,
        nombre=data.nombre,
        apellidos=data.apellidos,
        email=data.email,
        hashed_pwd=hashed_pwd,
        rol=data.rol,
        carrera=data.carrera,
        zona_horaria=data.zona_horaria,
        db=db,
    )


# ──────────────────────────────────────────────────────────────────────────────
# LOGIN
# ──────────────────────────────────────────────────────────────────────────────

async def login_user(data: LoginRequest, db: AsyncIOMotorDatabase) -> TokenResponse:
    col = db["usuarios"]

    # 1. Buscar usuario por email o código (soportando ambos esquemas)
    doc = await col.find_one({
        "$or": [
            {"email": data.identificador},
            {"correo_institucional": data.identificador},
            {"codigo_estudiante": data.identificador},
            {"perfil_alumno.codigo_estudiante": data.identificador},
            {"perfil_coordinador.codigo_coordinador": data.identificador},
        ]
    })
    if not doc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales inválidas.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 2. Verificar contraseña
    stored_hash = doc.get("password") or doc.get("contrasena_hash")
    if not stored_hash or not await verify_password_async(data.password, stored_hash):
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

    # Actualizar último login
    await col.update_one(
        {"_id": doc["_id"]},
        {"$set": {"ultimo_login": datetime.now(timezone.utc)}},
    )

    log_audit_event(
        db=db,
        tipo_evento="LOGIN_EXITOSO",
        id_usuario=str(doc["_id"]),
        correo_usuario=doc.get("email") or doc.get("correo_institucional"),
        detalles_accion={"rol": doc.get("rol", "estudiante")}
    )

    tokens = _build_tokens(str(doc["_id"]), doc.get("rol", "estudiante"))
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
    Genera y persiste un token de recuperación y envía el correo con el enlace.
    Acepta tanto correo institucional como código de estudiante.
    En desarrollo, devuelve además el token y la URL para pruebas locales.
    """
    col_usuarios = db["usuarios"]
    col_recovery = db["recuperacion_password"]
    term = email.strip()

    doc = await col_usuarios.find_one({
        "$or": [
            {"email": term},
            {"correo_institucional": term},
            {"codigo_estudiante": term},
            {"perfil_alumno.codigo_estudiante": term},
            {"perfil_coordinador.codigo_coordinador": term},
        ]
    })
    # Respuesta genérica para no revelar si el identificador existe
    if not doc:
        return {"message": "Si la cuenta existe, recibirás un enlace de recuperación en tu correo institucional."}

    dest_email = doc.get("email") or doc.get("correo_institucional")
    if not dest_email:
        return {"message": "Si la cuenta existe, recibirás un enlace de recuperación en tu correo institucional."}

    nombre_usuario = (
        f"{doc.get('nombre', '')} {doc.get('apellidos', '')}".strip()
        or (doc.get("perfil_alumno") or {}).get("nombre_completo")
        or (doc.get("perfil_coordinador") or {}).get("nombre_completo")
        or "Usuario"
    )

    token = secrets.token_urlsafe(48)
    expiracion = datetime.now(timezone.utc) + timedelta(hours=2)

    # Invalidar tokens anteriores pendientes de este usuario
    await col_recovery.update_many(
        {"usuario_id": doc["_id"], "usado": False},
        {"$set": {"usado": True, "revocado": True}}
    )

    await col_recovery.insert_one(
        {
            "usuario_id": doc["_id"],
            "token": token,
            "expiracion": expiracion,
            "usado": False,
            "creado_en": datetime.now(timezone.utc),
        }
    )

    # Construir URL del frontend asegurando que no se duplique base_path (/sijaf)
    base_url = settings.frontend_url.rstrip("/")
    base_path = settings.public_base_path.rstrip("/")
    if base_path and base_url.endswith(base_path):
        app_url = base_url
    else:
        app_url = f"{base_url}{base_path}"
    reset_url = f"{app_url}/reset-password?token={token}"

    sent = False
    try:
        sent = await send_password_reset_email(dest_email, nombre_usuario, reset_url)
    except Exception as exc:
        print(f"[AUTH ERROR] Error enviando correo de recuperación: {exc}")

    response = {
        "message": "Si la cuenta existe, recibirás un enlace de recuperación en tu correo institucional.",
    }
    if not sent and (settings.app_env == "development" or not settings.smtp_host):
        response["_dev_token"] = token
        response["_dev_reset_url"] = reset_url
    return response


async def verify_password_reset_token(token: str, db: AsyncIOMotorDatabase) -> dict:
    """Verifica si un token de restablecimiento es válido y no ha expirado."""
    col_recovery = db["recuperacion_password"]
    col_usuarios = db["usuarios"]

    record = await col_recovery.find_one({"token": token, "usado": False})
    if not record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de recuperación es inválido o ya ha sido utilizado.",
        )

    exp = record["expiracion"]
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)

    if exp < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El enlace de recuperación ha expirado. Por favor solicita uno nuevo.",
        )

    doc = await col_usuarios.find_one({"_id": record["usuario_id"]})
    email_masked = ""
    if doc:
        raw_email = doc.get("email") or doc.get("correo_institucional") or ""
        if "@" in raw_email:
            parts = raw_email.split("@")
            prefix = parts[0][:3] if len(parts[0]) >= 3 else parts[0]
            email_masked = f"{prefix}***@{parts[1]}"

    return {
        "valid": True,
        "email_masked": email_masked,
        "message": "Token válido.",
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

    exp = record["expiracion"]
    if exp.tzinfo is None:
        exp = exp.replace(tzinfo=timezone.utc)

    if exp < datetime.now(timezone.utc):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El token ha expirado. Solicita uno nuevo.",
        )

    hashed = await hash_password_async(nueva_password)
    await col_usuarios.update_one(
        {"_id": record["usuario_id"]},
        {"$set": {"password": hashed, "contrasena_hash": hashed}},
    )
    await col_recovery.update_one(
        {"_id": record["_id"]},
        {"$set": {"usado": True, "usado_en": datetime.now(timezone.utc)}},
    )

    return {"message": "Contraseña actualizada correctamente. Ya puedes iniciar sesión."}
