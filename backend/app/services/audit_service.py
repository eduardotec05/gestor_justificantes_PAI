"""
Servicio de bitácora de auditoría (ISO/IEC 25010 y LGPDPPSO).
Registra eventos del sistema en la colección `auditoria_logs` de MongoDB de forma asíncrona.
"""

import asyncio
from datetime import datetime, timezone
import logging
from typing import Any, Optional
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorDatabase

logger = logging.getLogger(__name__)


def log_audit_event(
    db: AsyncIOMotorDatabase,
    tipo_evento: str,
    ip_origen: str = "127.0.0.1",
    id_usuario: Optional[str] = None,
    correo_usuario: Optional[str] = None,
    detalles_accion: Any = None,
) -> None:
    """
    Programa la inserción de un registro de auditoría en segundo plano
    sin bloquear ni interrumpir la petición del usuario.
    """
    async def _insert_log():
        try:
            doc = {
                "tipo_evento": tipo_evento,
                "ip_origen": ip_origen or "unknown",
                "correo_usuario": correo_usuario,
                "marca_tiempo_utc": datetime.now(timezone.utc),
                "detalles_accion": detalles_accion or {},
            }
            if id_usuario and ObjectId.is_valid(id_usuario):
                doc["id_usuario"] = ObjectId(id_usuario)

            await db["auditoria_logs"].insert_one(doc)
        except Exception as exc:
            logger.error("Error al registrar auditoría (%s): %s", tipo_evento, exc)

    task = asyncio.create_task(_insert_log())
    def _on_done(t: asyncio.Task):
        if not t.cancelled() and (exc := t.exception()):
            logger.error("Fallo tarea de auditoría: %s", exc)
    task.add_done_callback(_on_done)
