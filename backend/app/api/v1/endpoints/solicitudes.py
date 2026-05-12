"""
Router de solicitudes – /api/v1/solicitudes

Endpoints:
  POST /          → Crear una nueva solicitud (Estudiante)
  GET /me         → Obtener solicitudes del estudiante autenticado
  GET /           → Obtener todas las solicitudes (Coordinador)
"""

from typing import List
from fastapi import APIRouter, Depends, status, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.database import get_db
from app.dependencies import get_current_active_user
from app.schemas.auth import UsuarioPublico
from app.schemas.solicitud import SolicitudCreate, SolicitudResponse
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

    solicitudes = await solicitud_service.get_todas_solicitudes(db)
    
    results = []
    for sol in solicitudes:
        s_dict = sol.model_dump()
        s_dict["id"] = str(sol.id)
        s_dict["estudiante_id"] = str(sol.estudiante_id)
        results.append(s_dict)
        
    return results
