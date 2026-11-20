"""
Conexión asíncrona a MongoDB usando Motor.
Se obtiene la instancia de la base de datos a través de get_db().
"""

import os
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import settings

_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None


async def ensure_indexes(db: AsyncIOMotorDatabase) -> None:
    """Crea índices críticos de MongoDB para soportar 4000+ usuarios con baja latencia."""
    try:
        # Índices para usuarios (login, filtros por carrera/rol, unicidad)
        await db.usuarios.create_index("email", unique=False, background=True)
        await db.usuarios.create_index("correo_institucional", unique=False, background=True)
        await db.usuarios.create_index("codigo_estudiante", unique=False, background=True)
        await db.usuarios.create_index("perfil_alumno.codigo_estudiante", background=True)
        await db.usuarios.create_index("perfil_coordinador.codigo_coordinador", background=True)
        await db.usuarios.create_index([("rol", 1), ("carrera", 1)], background=True)
        await db.usuarios.create_index("perfil_alumno.nombre_carrera", background=True)
        await db.usuarios.create_index("perfil_alumno.clave_carrera", background=True)

        # Índices para solicitudes (consultas de alumno, coordinador y verificación QR)
        await db.solicitudes.create_index("folio", background=True)
        await db.solicitudes.create_index("folio_solicitud", background=True)
        await db.solicitudes.create_index([("estudiante_id", 1), ("fecha_inicio", -1)], background=True)
        await db.solicitudes.create_index([("alumno.id_usuario", 1), ("fecha_inicio", -1)], background=True)
        await db.solicitudes.create_index([("carrera", 1), ("fecha_inicio", -1)], background=True)
        await db.solicitudes.create_index([("alumno.clave_carrera", 1), ("fecha_inicio", -1)], background=True)
        await db.solicitudes.create_index([("estado", 1), ("fecha_inicio", -1)], background=True)

        # Índices TTL para limpieza automática de códigos de verificación y recuperación
        await db.verificaciones_registro.create_index("email", unique=True, background=True)
        await db.verificaciones_registro.create_index("expiracion", expireAfterSeconds=0, background=True)
        await db.recuperacion_password.create_index("token", unique=True, background=True)
        await db.recuperacion_password.create_index("expiracion", expireAfterSeconds=0, background=True)
    except Exception as exc:
        print(f"⚠️  Advertencia al crear índices en MongoDB: {exc}")


async def connect_db() -> None:
    global _client, _db
    client_kwargs = {
        "maxPoolSize": settings.mongo_max_pool_size,
        "minPoolSize": settings.mongo_min_pool_size,
        "serverSelectionTimeoutMS": 5000,
    }
    if settings.mongo_uri.startswith("mongodb+srv://") and os.path.exists("/etc/ssl/cert.pem"):
        client_kwargs["tlsCAFile"] = "/etc/ssl/cert.pem"
    _client = AsyncIOMotorClient(settings.mongo_uri, **client_kwargs)
    _db = _client[settings.mongo_db_name]
    # Verificar conexión
    await _client.admin.command("ping")
    await ensure_indexes(_db)
    print(f"✅  Conectado a MongoDB: {settings.mongo_db_name} (Pool: {settings.mongo_min_pool_size}-{settings.mongo_max_pool_size})")


async def close_db() -> None:
    global _client
    if _client:
        _client.close()
        print("🔌  Conexión a MongoDB cerrada.")


def get_db() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("La base de datos no está inicializada. Llama a connect_db() primero.")
    return _db
