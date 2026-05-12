"""
Conexión asíncrona a MongoDB usando Motor.
Se obtiene la instancia de la base de datos a través de get_db().
"""

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from app.core.config import settings

_client: AsyncIOMotorClient | None = None
_db: AsyncIOMotorDatabase | None = None


async def connect_db() -> None:
    global _client, _db
    _client = AsyncIOMotorClient(settings.mongo_uri)
    _db = _client[settings.mongo_db_name]
    # Verificar conexión
    await _client.admin.command("ping")
    print(f"✅  Conectado a MongoDB: {settings.mongo_db_name}")


async def close_db() -> None:
    global _client
    if _client:
        _client.close()
        print("🔌  Conexión a MongoDB cerrada.")


def get_db() -> AsyncIOMotorDatabase:
    if _db is None:
        raise RuntimeError("La base de datos no está inicializada. Llama a connect_db() primero.")
    return _db
