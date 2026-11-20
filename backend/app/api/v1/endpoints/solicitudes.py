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
from app.schemas.solicitud import (
    SolicitudCreate,
    SolicitudResponse,
    SolicitudUpdateEstado,
    VerificacionJustificanteResponse,
)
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
    "/verificar/{folio:path}",
    response_model=VerificacionJustificanteResponse,
    summary="Verificar autenticidad de un justificante (Público)",
)
async def verificar_justificante(
    folio: str,
    db: AsyncIOMotorDatabase = Depends(get_db),
) -> VerificacionJustificanteResponse:
    """Endpoint público para validar un justificante mediante su folio o código QR."""
    return await solicitud_service.verificar_justificante_por_folio(folio, db)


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
    import hashlib
    import uuid
    import re
    from app.core.config import settings

    if not ObjectId.is_valid(solicitud_id):
        raise HTTPException(status_code=400, detail="ID de solicitud inválido.")

    sol_doc = await db.solicitudes.find_one({"_id": ObjectId(solicitud_id)})
    if not sol_doc:
        raise HTTPException(status_code=404, detail="Solicitud no encontrada.")

    owner_id = sol_doc.get("estudiante_id") or (sol_doc.get("alumno") or {}).get("id_usuario")
    if str(owner_id) != current_user.id:
        raise HTTPException(status_code=403, detail="Esta solicitud no te pertenece.")

    allowed_mimes = {"application/pdf", "image/png", "image/jpeg"}
    allowed_exts = {".pdf", ".png", ".jpg", ".jpeg"}
    orig_name = os.path.basename(file.filename or "evidencia.pdf")
    ext = os.path.splitext(orig_name)[1].lower()
    if file.content_type not in allowed_mimes or ext not in allowed_exts:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de archivo no permitido. Solo se aceptan PDF, PNG o JPG.",
        )

    content_bytes = await file.read()
    max_bytes = 5 * 1024 * 1024  # 5 MB
    if len(content_bytes) > max_bytes:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="El archivo supera el tamaño máximo permitido de 5 MB.",
        )

    # Validar magic bytes (PDF / PNG / JPEG)
    is_valid_signature = (
        content_bytes.startswith(b"%PDF-")
        or content_bytes.startswith(b"\x89PNG\r\n\x1a\n")
        or content_bytes.startswith(b"\xff\xd8\xff")
    )
    if not is_valid_signature:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El contenido binario del archivo no coincide con un PDF o imagen válida.",
        )

    # Sanitizar nombre de archivo con UUID v4 (evita Path Traversal)
    clean_base = re.sub(r"[^a-zA-Z0-9._-]", "_", orig_name)[:80]
    safe_filename = f"{solicitud_id}_{uuid.uuid4().hex[:12]}_{clean_base}"
    filepath = os.path.join("uploads", "evidencias", safe_filename)

    with open(filepath, "wb") as buffer:
        buffer.write(content_bytes)

    sha256_hash = hashlib.sha256(content_bytes).hexdigest()
    now = datetime.now(timezone.utc)
    mime_type = file.content_type
    base_prefix = settings.public_base_path.rstrip("/")
    ruta_rel = f"{base_prefix}/uploads/evidencias/{safe_filename}"

    # Actualizar la solicitud en la base de datos (compatible con $jsonSchema de sijaf y API actual)
    nueva_evidencia = {
        "nombre_archivo_original": orig_name,
        "tipo_mime": mime_type,
        "tamano_bytes": len(content_bytes),
        "ruta_almacenamiento": ruta_rel,
        "hash_sha256": sha256_hash,
        "fecha_carga": now,
        "ruta_imagen": ruta_rel,
        "nombre_original": orig_name,
        "tipo_archivo": mime_type,
        "fecha_subida": now,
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
