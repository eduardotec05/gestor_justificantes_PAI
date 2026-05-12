"""
Servicios para la gestión de solicitudes.
Contiene la lógica de negocio y las consultas a la base de datos.
"""

from datetime import datetime
import random
from typing import List
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from fastapi import HTTPException, status

from app.schemas.solicitud import SolicitudCreate
from app.models.solicitud import SolicitudInDB, HistorialEstado
from app.schemas.auth import UsuarioPublico


def generar_folio() -> str:
    """Genera un folio único simple: JUS-<AÑO>-<RANDOM>"""
    year = datetime.now().year
    random_id = f"{random.randint(1000, 9999)}"
    return f"JUS-{year}-{random_id}"


async def create_solicitud(
    data: SolicitudCreate, 
    user: UsuarioPublico, 
    db: AsyncIOMotorDatabase
) -> SolicitudInDB:
    """Crea una nueva solicitud en estado pendiente."""
    
    # Prepara el historial inicial
    historial_inicial = HistorialEstado(
        estado="pendiente",
        accion="creación",
        comentario="Solicitud creada por el estudiante."
    )

    nueva_solicitud = SolicitudInDB(
        folio=generar_folio(),
        estudiante_id=ObjectId(user.id),
        nombre_estudiante=f"{user.nombre} {user.apellidos or ''}".strip(),
        motivo=data.motivo,
        descripcion=data.descripcion,
        fecha_inicio=data.fecha_inicio,
        fecha_fin=data.fecha_fin,
        estado="pendiente",
        evidencias=[],
        historial_estados=[historial_inicial],
        archivo_generado=None
    )

    solicitud_dict = nueva_solicitud.model_dump(by_alias=True, exclude={"id"})
    solicitud_dict["estudiante_id"] = ObjectId(solicitud_dict["estudiante_id"])
    
    result = await db.solicitudes.insert_one(solicitud_dict)
    
    # Recupera el documento creado para asegurar el ID
    created_doc = await db.solicitudes.find_one({"_id": result.inserted_id})
    return SolicitudInDB(**created_doc)


async def get_solicitudes_by_estudiante(
    user_id: str, 
    db: AsyncIOMotorDatabase
) -> List[SolicitudInDB]:
    """Obtiene todas las solicitudes de un estudiante específico."""
    cursor = db.solicitudes.find({
        "estudiante_id": {"$in": [ObjectId(user_id), str(user_id)]}
    }).sort("fecha_inicio", -1)
    solicitudes = await cursor.to_list(length=100)
    return [SolicitudInDB(**sol) for sol in solicitudes]


async def get_todas_solicitudes(db: AsyncIOMotorDatabase) -> List[SolicitudInDB]:
    """Obtiene todas las solicitudes (para el coordinador)."""
    cursor = db.solicitudes.find().sort("fecha_inicio", -1)
    solicitudes = await cursor.to_list(length=500)
    return [SolicitudInDB(**sol) for sol in solicitudes]
