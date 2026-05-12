"""
Router de solicitudes – /api/v1/solicitudes

Endpoints:
  POST /          → Crear una nueva solicitud (Estudiante)
  GET /me         → Obtener solicitudes del estudiante autenticado
  GET /           → Obtener todas las solicitudes (Coordinador)
"""

from typing import List
import os
import shutil
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, status, HTTPException, UploadFile, File
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_db
from app.dependencies import get_current_active_user
from app.schemas.auth import UsuarioPublico
from app.schemas.solicitud import SolicitudCreate, SolicitudResponse, SolicitudUpdateEstado
from app.services import solicitud_service

router = APIRouter(prefix="/solicitudes", tags=["Solicitudes"])


@router.post(
    "/",
    response_model=SolicitudResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Crear nueva solicitud de justificante",
)
async def create_solicitud(
    data: SolicitudCreate,
    current_user: UsuarioPublico = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    """
    Crea una solicitud de justificante para el estudiante autenticado.
    Se inicializa con estado 'pendiente'.
    """
    if current_user.rol != "estudiante":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los estudiantes pueden crear solicitudes de justificante."
        )

    # El servicio devuelve SolicitudInDB, lo convertimos a dict manipulando el ID
    solicitud = await solicitud_service.create_solicitud(data, current_user, db)
    
    sol_dict = solicitud.model_dump()
    sol_dict["id"] = str(solicitud.id)
    sol_dict["estudiante_id"] = str(solicitud.estudiante_id)
    
    return sol_dict


@router.get(
    "/me",
    response_model=List[SolicitudResponse],
    summary="Obtener mis solicitudes (Estudiante)",
)
async def get_mis_solicitudes(
    current_user: UsuarioPublico = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> List[dict]:
    """
    Devuelve la lista de justificantes que pertenecen al usuario que hace la petición.
    """
    if current_user.rol != "estudiante":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Este endpoint es exclusivo para estudiantes."
        )

    solicitudes = await solicitud_service.get_solicitudes_by_estudiante(current_user.id, db)
    
    results = []
    for sol in solicitudes:
        s_dict = sol.model_dump()
        s_dict["id"] = str(sol.id)
        s_dict["estudiante_id"] = str(sol.estudiante_id)
        results.append(s_dict)
        
    return results


@router.get(
    "/",
    response_model=List[SolicitudResponse],
    summary="Obtener todas las solicitudes (Coordinador/Admin)",
)
async def get_todas_solicitudes(
    current_user: UsuarioPublico = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> List[dict]:
    """
    Devuelve la lista global de justificantes. 
    Solo permitido para coordinadores o administradores.
    """
    if current_user.rol not in ["coordinador", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para ver todas las solicitudes."
        )

    # El coordinador solo ve los justificantes de su propia carrera
    carrera_filter = current_user.carrera if current_user.rol == "coordinador" else None

    solicitudes = await solicitud_service.get_todas_solicitudes(db, carrera=carrera_filter)
    
    results = []
    for sol in solicitudes:
        s_dict = sol.model_dump()
        s_dict["id"] = str(sol.id)
        s_dict["estudiante_id"] = str(sol.estudiante_id)
        results.append(s_dict)
        
    return results

@router.patch(
    "/{solicitud_id}/estado",
    response_model=SolicitudResponse,
    summary="Actualizar estado de una solicitud (Coordinador)",
)
async def update_solicitud_estado(
    solicitud_id: str,
    data: SolicitudUpdateEstado,
    current_user: UsuarioPublico = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    """
    Permite a un coordinador o administrador aprobar, rechazar o pedir cambios
    en una solicitud de justificante.
    """
    if current_user.rol not in ["coordinador", "admin"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos para evaluar solicitudes."
        )

    solicitud = await solicitud_service.update_solicitud_estado(
        solicitud_id=solicitud_id,
        data=data,
        coordinador_id=current_user.id,
        db=db
    )
    
    sol_dict = solicitud.model_dump()
    sol_dict["id"] = str(solicitud.id)
    sol_dict["estudiante_id"] = str(solicitud.estudiante_id)
    
    return sol_dict

@router.post(
    "/{solicitud_id}/evidencia",
    response_model=SolicitudResponse,
    summary="Subir archivo de evidencia para una solicitud",
)
async def upload_evidencia(
    solicitud_id: str,
    file: UploadFile = File(...),
    current_user: UsuarioPublico = Depends(get_current_active_user),
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> dict:
    """
    Sube un archivo de evidencia (PDF, JPG, PNG) para respaldar la solicitud.
    """
    if current_user.rol != "estudiante":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los estudiantes pueden subir evidencias."
        )

    # Validar que la solicitud exista y le pertenezca al estudiante
    from bson import ObjectId
    sol_doc = await db.solicitudes.find_one({"_id": ObjectId(solicitud_id)})
    if not sol_doc:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada.")
        
    if str(sol_doc["estudiante_id"]) != current_user.id:
        raise HTTPException(status_code=403, detail="Esta solicitud no te pertenece.")

    # Guardar archivo físicamente
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    safe_filename = f"{solicitud_id}_{timestamp}_{file.filename.replace(' ', '_')}"
    filepath = os.path.join("uploads", "evidencias", safe_filename)
    
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Actualizar la solicitud en la base de datos
    nueva_evidencia = {
        "ruta_imagen": f"/uploads/evidencias/{safe_filename}",
        "nombre_original": file.filename,
        "tipo_archivo": file.content_type,
        "fecha_subida": datetime.now(timezone.utc)
    }
    
    result = await db.solicitudes.find_one_and_update(
        {"_id": ObjectId(solicitud_id)},
        {"$push": {"evidencias": nueva_evidencia}},
        return_document=True
    )
    
    from app.models.solicitud import SolicitudInDB
    solicitud_actualizada = SolicitudInDB(**result)
    sol_dict = solicitud_actualizada.model_dump()
    sol_dict["id"] = str(solicitud_actualizada.id)
    sol_dict["estudiante_id"] = str(solicitud_actualizada.estudiante_id)
    
    return sol_dict
