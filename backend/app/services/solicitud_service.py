"""
Servicios para la gestión de solicitudes.
Contiene la lógica de negocio y las consultas a la base de datos.
"""

from datetime import datetime
import random
from typing import Optional, List
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId

from app.schemas.auth import UsuarioPublico
from app.models.solicitud import SolicitudInDB, HistorialEstado
from app.schemas.solicitud import SolicitudCreate, SolicitudUpdateEstado
from app.services.pdf_service import generar_pdf_justificante
import os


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
    
    # Enrich with foto_perfil, carrera, codigo_estudiante
    estudiante_ids = list(set([sol["estudiante_id"] for sol in solicitudes]))
    if estudiante_ids:
        usuarios = await db.usuarios.find({"_id": {"$in": estudiante_ids}}, {"_id": 1, "foto_perfil": 1, "carrera": 1, "codigo_estudiante": 1}).to_list(length=None)
        user_map = {u["_id"]: u for u in usuarios}
        for sol in solicitudes:
            u = user_map.get(sol["estudiante_id"])
            if u:
                if u.get("foto_perfil"):
                    sol["foto_perfil"] = f"http://localhost:8000/uploads/avatars/{u['foto_perfil']}"
                sol["carrera"] = u.get("carrera")
                sol["codigo_estudiante"] = u.get("codigo_estudiante")

    return [SolicitudInDB(**sol) for sol in solicitudes]


async def get_todas_solicitudes(db: AsyncIOMotorDatabase, carrera: Optional[str] = None) -> List[SolicitudInDB]:
    """Obtiene todas las solicitudes (para el coordinador). Filtra por carrera si se especifica."""
    query = {}
    if carrera:
        # Encontrar todos los usuarios de la carrera
        cursor_users = db.usuarios.find({"carrera": carrera}, {"_id": 1})
        users = await cursor_users.to_list(length=None)
        user_ids = [u["_id"] for u in users]
        # Si no hay usuarios en esa carrera, no habrá solicitudes
        if not user_ids:
            return []
        query["estudiante_id"] = {"$in": user_ids}

    cursor = db.solicitudes.find(query).sort("fecha_inicio", -1)
    solicitudes = await cursor.to_list(length=500)
    
    # Enrich with foto_perfil, carrera, codigo_estudiante
    estudiante_ids = list(set([sol["estudiante_id"] for sol in solicitudes]))
    if estudiante_ids:
        usuarios = await db.usuarios.find({"_id": {"$in": estudiante_ids}}, {"_id": 1, "foto_perfil": 1, "carrera": 1, "codigo_estudiante": 1}).to_list(length=None)
        user_map = {u["_id"]: u for u in usuarios}
        for sol in solicitudes:
            u = user_map.get(sol["estudiante_id"])
            if u:
                if u.get("foto_perfil"):
                    sol["foto_perfil"] = f"http://localhost:8000/uploads/avatars/{u['foto_perfil']}"
                sol["carrera"] = u.get("carrera")
                sol["codigo_estudiante"] = u.get("codigo_estudiante")
                
    return [SolicitudInDB(**sol) for sol in solicitudes]

async def update_solicitud_estado(
    solicitud_id: str,
    data: SolicitudUpdateEstado,
    coordinador_id: str,
    db: AsyncIOMotorDatabase
) -> SolicitudInDB:
    """Actualiza el estado de una solicitud y añade el cambio al historial."""
    from datetime import datetime, timezone
    
    sol_doc = await db.solicitudes.find_one({"_id": ObjectId(solicitud_id)})
    if not sol_doc:
        from fastapi import HTTPException, status
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud no encontrada."
        )

    nuevo_historial = {
        "estado": data.estado,
        "accion": "cambio_estado",
        "comentario": data.comentario,
        "coordinador_id": ObjectId(coordinador_id),
        "fecha": datetime.now(timezone.utc)
    }

    update_data = {"estado": data.estado}
    
    if data.estado == "aprobado":
        # Generar PDF
        estudiante = await db.usuarios.find_one({"_id": sol_doc["estudiante_id"]})
        coordinador = await db.usuarios.find_one({"_id": ObjectId(coordinador_id)})
        nombre_coord = "El Coordinador"
        if coordinador:
            nombre_coord = f"{coordinador.get('nombre', '')} {coordinador.get('apellidos', '')}".strip()

        if estudiante:
            output_dir = "uploads/justificantes"
            os.makedirs(output_dir, exist_ok=True)
            output_path = f"{output_dir}/{sol_doc['folio'].replace('/', '-')}.pdf"
            
            try:
                generar_pdf_justificante(
                    folio=sol_doc["folio"],
                    nombre_estudiante=sol_doc["nombre_estudiante"],
                    codigo_estudiante=estudiante.get("codigo_estudiante", "N/A"),
                    carrera=estudiante.get("carrera", "N/A"),
                    motivo=sol_doc["motivo"],
                    fecha_inicio=sol_doc["fecha_inicio"],
                    fecha_fin=sol_doc["fecha_fin"],
                    nombre_coordinador=nombre_coord,
                    output_path=output_path
                )
                
                update_data["archivo_generado"] = {
                    "ruta_archivo": f"/{output_path}",
                    "fecha_generado": datetime.now(timezone.utc)
                }
            except Exception as e:
                print(f"Error generando PDF: {e}")

    result = await db.solicitudes.find_one_and_update(
        {"_id": ObjectId(solicitud_id)},
        {
            "$set": update_data,
            "$push": {"historial_estados": nuevo_historial}
        },
        return_document=True
    )

    return SolicitudInDB(**result)
