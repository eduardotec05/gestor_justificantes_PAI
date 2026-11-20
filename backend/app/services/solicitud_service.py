"""
Servicios para la gestión de solicitudes.
Contiene la lógica de negocio y las consultas a la base de datos.
"""

import asyncio
from datetime import datetime, timezone
import logging
import os
import random
from typing import Optional, List
from fastapi import HTTPException, status
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId

from app.core.config import settings
from app.schemas.auth import UsuarioPublico
from app.models.solicitud import SolicitudInDB, HistorialEstado
from app.schemas.solicitud import (
    SolicitudCreate,
    SolicitudUpdateEstado,
    VerificacionJustificanteResponse,
)
from app.services.email_service import (
    send_new_request_to_coordinator_email,
    send_decision_to_student_email,
)
from app.services.pdf_service import generar_pdf_justificante
from app.services.audit_service import log_audit_event

logger = logging.getLogger(__name__)


def _schedule_email_task(coro) -> None:
    """Ejecuta el envío de correo en segundo plano sin bloquear ni fallar la petición."""
    task = asyncio.create_task(coro)

    def _on_done(t: asyncio.Task) -> None:
        if not t.cancelled() and (exc := t.exception()):
            logger.error("Error en envío de correo en segundo plano: %s", exc)

    task.add_done_callback(_on_done)

_ESTADO_TO_DB = {
    "pendiente": "PENDIENTE",
    "aprobado": "APROBADA",
    "rechazado": "RECHAZADA",
    "requiere_cambios": "REQUIERE_CAMBIOS",
}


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
    now = datetime.now(timezone.utc)
    folio = generar_folio()
    nombre_estudiante = f"{user.nombre} {user.apellidos or ''}".strip()
    total_dias = max(1, (data.fecha_fin - data.fecha_inicio).days + 1)

    historial_inicial = {
        "estado": "pendiente",
        "accion": "creación",
        "comentario": "Solicitud creada por el estudiante.",
        "fecha": now,
    }

    solicitud_dict = {
        # Campos requeridos por el validador $jsonSchema de sijaf.solicitudes
        "folio_solicitud": folio,
        "alumno": {
            "id_usuario": ObjectId(user.id),
            "codigo_estudiante": user.codigo_estudiante,
            "nombre_completo": nombre_estudiante,
            "correo_institucional": str(user.email),
            "clave_carrera": user.carrera or "S/C",
        },
        "motivo": {
            "clave_motivo": data.motivo.upper(),
            "descripcion_motivo": data.motivo,
            "articulo_rgepa": "RGEPA Art. 53",
        },
        "motivo_str": data.motivo,
        "ciclo_escolar": f"{now.year}{'A' if now.month <= 6 else 'B'}",
        "fecha_solicitud": now,
        "periodo_falta": {
            "fecha_inicio": data.fecha_inicio,
            "fecha_fin": data.fecha_fin,
            "total_dias_falta": int(total_dias),
        },
        "descripcion_falta": data.descripcion or "",
        "estado": "PENDIENTE",
        "dias_habiles_transcurridos": 0,
        # Campos de compatibilidad con la API actual
        "folio": folio,
        "estudiante_id": ObjectId(user.id),
        "nombre_estudiante": nombre_estudiante,
        "codigo_estudiante": user.codigo_estudiante,
        "carrera": user.carrera,
        "descripcion": data.descripcion or "",
        "fecha_inicio": data.fecha_inicio,
        "fecha_fin": data.fecha_fin,
        "evidencias": [],
        "historial_estados": [historial_inicial],
        "archivo_generado": None,
    }

    result = await db.solicitudes.insert_one(solicitud_dict)

    # Recupera el documento creado para asegurar el ID
    created_doc = await db.solicitudes.find_one({"_id": result.inserted_id})

    # Registrar en bitácora de auditoría
    log_audit_event(
        db=db,
        tipo_evento="SOLICITUD_CREADA",
        id_usuario=user.id,
        correo_usuario=user.email,
        detalles_accion={"folio": folio, "motivo": data.motivo, "carrera": user.carrera}
    )

    # Notificar por correo a los coordinadores de la carrera (y coordinadores generales)
    coord_query: dict = {
        "rol": {"$in": ["coordinador", "COORDINADOR"]},
        "activo": {"$ne": False},
    }
    if user.carrera:
        coord_query["$or"] = [
            {"carrera": user.carrera},
            {"perfil_coordinador.clave_carrera": user.carrera},
            {"carrera": None},
            {"carrera": {"$exists": False}},
        ]

    coordinadores = await db.usuarios.find(
        coord_query,
        {"email": 1, "correo_institucional": 1, "nombre": 1, "apellidos": 1, "perfil_coordinador": 1},
    ).to_list(length=50)

    fecha_inicio_str = data.fecha_inicio.strftime("%d/%m/%Y")
    fecha_fin_str = data.fecha_fin.strftime("%d/%m/%Y")
    seen_emails: set[str] = set()
    for coord in coordinadores:
        coord_email = coord.get("email") or coord.get("correo_institucional")
        if not coord_email or coord_email in seen_emails:
            continue
        seen_emails.add(coord_email)
        pc = coord.get("perfil_coordinador") or {}
        nombre_coord = (
            f"{coord.get('nombre', '')} {coord.get('apellidos', '')}".strip()
            or pc.get("nombre_completo")
            or "Coordinador"
        )
        _schedule_email_task(
            send_new_request_to_coordinator_email(
                to_email=coord_email,
                nombre_coordinador=nombre_coord,
                nombre_estudiante=nombre_estudiante,
                codigo_estudiante=user.codigo_estudiante,
                carrera=user.carrera or "Sin especificar",
                folio=folio,
                motivo=data.motivo,
                fecha_inicio=fecha_inicio_str,
                fecha_fin=fecha_fin_str,
            )
        )

    return SolicitudInDB(**created_doc)


async def get_solicitudes_by_estudiante(
    user_id: str, 
    db: AsyncIOMotorDatabase
) -> List[SolicitudInDB]:
    """Obtiene todas las solicitudes de un estudiante específico."""
    cursor = db.solicitudes.find({
        "$or": [
            {"estudiante_id": {"$in": [ObjectId(user_id), str(user_id)]}},
            {"alumno.id_usuario": ObjectId(user_id)},
        ]
    }).sort("fecha_inicio", -1)
    solicitudes = await cursor.to_list(length=100)
    
    # Enrich with foto_perfil, carrera, codigo_estudiante
    estudiante_ids = list(set([
        sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
        for sol in solicitudes
        if sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
    ]))
    if estudiante_ids:
        usuarios = await db.usuarios.find(
            {"_id": {"$in": estudiante_ids}},
            {"_id": 1, "foto_perfil": 1, "carrera": 1, "codigo_estudiante": 1, "perfil_alumno": 1}
        ).to_list(length=None)
        user_map = {u["_id"]: u for u in usuarios}
        base_prefix = settings.public_base_path.rstrip("/")
        for sol in solicitudes:
            est_id = sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
            u = user_map.get(est_id)
            if u:
                if u.get("foto_perfil"):
                    sol["foto_perfil"] = f"{base_prefix}/uploads/avatars/{u['foto_perfil']}"
                pa = u.get("perfil_alumno") or {}
                sol["carrera"] = u.get("carrera") or pa.get("nombre_carrera") or pa.get("clave_carrera")
                sol["codigo_estudiante"] = u.get("codigo_estudiante") or pa.get("codigo_estudiante")

    return [SolicitudInDB(**sol) for sol in solicitudes]


async def get_todas_solicitudes(db: AsyncIOMotorDatabase, carrera: Optional[str] = None) -> List[SolicitudInDB]:
    """Obtiene todas las solicitudes (para el coordinador). Filtra por carrera si se especifica."""
    query = {}
    if carrera:
        # Filtrar directamente por índice de carrera en solicitudes y fallback por usuarios
        cursor_users = db.usuarios.find(
            {
                "$or": [
                    {"carrera": carrera},
                    {"perfil_alumno.nombre_carrera": carrera},
                    {"perfil_alumno.clave_carrera": carrera},
                ]
            },
            {"_id": 1}
        )
        users = await cursor_users.to_list(length=5000)
        user_ids = [u["_id"] for u in users]
        or_clauses = [
            {"carrera": carrera},
            {"alumno.clave_carrera": carrera},
        ]
        if user_ids:
            or_clauses.extend([
                {"estudiante_id": {"$in": user_ids}},
                {"alumno.id_usuario": {"$in": user_ids}},
            ])
        query["$or"] = or_clauses

    cursor = db.solicitudes.find(query).sort("fecha_inicio", -1)
    solicitudes = await cursor.to_list(length=500)
    
    # Enrich with foto_perfil, carrera, codigo_estudiante
    estudiante_ids = list(set([
        sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
        for sol in solicitudes
        if sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
    ]))
    if estudiante_ids:
        usuarios = await db.usuarios.find(
            {"_id": {"$in": estudiante_ids}},
            {"_id": 1, "foto_perfil": 1, "carrera": 1, "codigo_estudiante": 1, "perfil_alumno": 1}
        ).to_list(length=None)
        user_map = {u["_id"]: u for u in usuarios}
        base_prefix = settings.public_base_path.rstrip("/")
        for sol in solicitudes:
            est_id = sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
            u = user_map.get(est_id)
            if u:
                if u.get("foto_perfil"):
                    sol["foto_perfil"] = f"{base_prefix}/uploads/avatars/{u['foto_perfil']}"
                pa = u.get("perfil_alumno") or {}
                sol["carrera"] = u.get("carrera") or pa.get("nombre_carrera") or pa.get("clave_carrera")
                sol["codigo_estudiante"] = u.get("codigo_estudiante") or pa.get("codigo_estudiante")
                
    return [SolicitudInDB(**sol) for sol in solicitudes]

async def update_solicitud_estado(
    solicitud_id: str,
    data: SolicitudUpdateEstado,
    coordinador_id: str,
    db: AsyncIOMotorDatabase
) -> SolicitudInDB:
    """Actualiza el estado de una solicitud y añade el cambio al historial."""
    now = datetime.now(timezone.utc)
    
    sol_doc = await db.solicitudes.find_one({"_id": ObjectId(solicitud_id)})
    if not sol_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud no encontrada."
        )

    nuevo_historial = {
        "estado": data.estado,
        "accion": "cambio_estado",
        "comentario": data.comentario,
        "coordinador_id": ObjectId(coordinador_id),
        "fecha": now
    }

    db_estado = _ESTADO_TO_DB.get(data.estado, data.estado.upper())
    update_data = {
        "estado": db_estado,
        "dictamen": {
            "comentario": data.comentario,
            "fecha_dictamen": now,
        },
    }
    
    if data.estado == "aprobado":
        # Generar PDF
        est_id = sol_doc.get("estudiante_id") or (sol_doc.get("alumno") or {}).get("id_usuario")
        estudiante = await db.usuarios.find_one({"_id": est_id}) if est_id else None
        coordinador = await db.usuarios.find_one({"_id": ObjectId(coordinador_id)})
        nombre_coord = "El Coordinador"
        if coordinador:
            pc = coordinador.get("perfil_coordinador") or {}
            nombre_coord = (
                f"{coordinador.get('nombre', '')} {coordinador.get('apellidos', '')}".strip()
                or pc.get("nombre_completo")
                or "El Coordinador"
            )

        if estudiante:
            folio_val = sol_doc.get("folio") or sol_doc.get("folio_solicitud") or "JUS-0000"
            output_dir = "uploads/justificantes"
            os.makedirs(output_dir, exist_ok=True)
            output_path = f"{output_dir}/{folio_val.replace('/', '-')}.pdf"
            pa = estudiante.get("perfil_alumno") or {}
            motivo_raw = sol_doc.get("motivo")
            motivo_texto = (
                sol_doc.get("motivo_str")
                or (motivo_raw.get("descripcion_motivo") if isinstance(motivo_raw, dict) else str(motivo_raw or ""))
            )
            periodo = sol_doc.get("periodo_falta") or {}
            
            try:
                await asyncio.to_thread(
                    generar_pdf_justificante,
                    folio=folio_val,
                    nombre_estudiante=sol_doc.get("nombre_estudiante") or (sol_doc.get("alumno") or {}).get("nombre_completo", "Estudiante"),
                    codigo_estudiante=estudiante.get("codigo_estudiante") or pa.get("codigo_estudiante", "N/A"),
                    carrera=estudiante.get("carrera") or pa.get("nombre_carrera", "N/A"),
                    motivo=motivo_texto,
                    fecha_inicio=sol_doc.get("fecha_inicio") or periodo.get("fecha_inicio"),
                    fecha_fin=sol_doc.get("fecha_fin") or periodo.get("fecha_fin"),
                    nombre_coordinador=nombre_coord,
                    output_path=output_path,
                )
                base_prefix = settings.public_base_path.rstrip("/")
                update_data["archivo_generado"] = {
                    "ruta_archivo": f"{base_prefix}/{output_path}",
                    "fecha_generado": now
                }
            except Exception as e:
                logger.error("Error generando PDF: %s", e)

    result = await db.solicitudes.find_one_and_update(
        {"_id": ObjectId(solicitud_id)},
        {
            "$set": update_data,
            "$push": {"historial_estados": nuevo_historial}
        },
        return_document=True
    )

    # Registrar en bitácora de auditoría
    folio_val = sol_doc.get("folio") or sol_doc.get("folio_solicitud") or "S/F"
    log_audit_event(
        db=db,
        tipo_evento=f"SOLICITUD_{data.estado.upper()}",
        id_usuario=coordinador_id,
        detalles_accion={"folio": folio_val, "solicitud_id": solicitud_id, "comentario": data.comentario}
    )

    # Notificar por correo al estudiante cuando el coordinador toma una decisión
    if data.estado in ("aprobado", "rechazado", "requiere_cambios"):
        est_id = sol_doc.get("estudiante_id") or (sol_doc.get("alumno") or {}).get("id_usuario")
        est_doc = await db.usuarios.find_one(
            {"_id": est_id},
            {"email": 1, "correo_institucional": 1, "nombre": 1, "apellidos": 1},
        ) if est_id else None

        alumno_embedded = sol_doc.get("alumno") or {}
        est_email = (
            (est_doc.get("email") or est_doc.get("correo_institucional")) if est_doc else None
        ) or alumno_embedded.get("correo_institucional")

        if est_email:
            nombre_est = (
                f"{est_doc.get('nombre', '')} {est_doc.get('apellidos', '')}".strip()
                if est_doc
                else ""
            ) or sol_doc.get("nombre_estudiante") or alumno_embedded.get("nombre_completo") or "Estudiante"
            folio_val = sol_doc.get("folio") or sol_doc.get("folio_solicitud") or "S/F"
            _schedule_email_task(
                send_decision_to_student_email(
                    to_email=est_email,
                    nombre_estudiante=nombre_est,
                    folio=folio_val,
                    estado=data.estado,
                    comentario=data.comentario,
                )
            )

    return SolicitudInDB(**result)


async def verificar_justificante_por_folio(
    folio: str,
    db: AsyncIOMotorDatabase,
) -> VerificacionJustificanteResponse:
    """Consulta pública para verificar la autenticidad de un justificante por folio."""
    sol_doc = await db.solicitudes.find_one({
        "$or": [
            {"folio": folio},
            {"folio_solicitud": folio},
        ]
    })
    if not sol_doc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No se encontró ningún justificante con este folio.",
        )

    sol = SolicitudInDB(**sol_doc)
    est_id = sol_doc.get("estudiante_id") or (sol_doc.get("alumno") or {}).get("id_usuario")
    est_doc = await db.usuarios.find_one(
        {"_id": est_id},
        {"codigo_estudiante": 1, "carrera": 1, "perfil_alumno": 1, "nombre": 1, "apellidos": 1},
    ) if est_id else None

    pa = (est_doc or {}).get("perfil_alumno") or {}
    alumno_emb = sol_doc.get("alumno") or {}
    codigo_est = (
        sol.codigo_estudiante
        or (est_doc or {}).get("codigo_estudiante")
        or pa.get("codigo_estudiante")
        or alumno_emb.get("codigo_estudiante")
    )
    carrera = (
        sol.carrera
        or (est_doc or {}).get("carrera")
        or pa.get("nombre_carrera")
        or pa.get("clave_carrera")
        or alumno_emb.get("clave_carrera")
    )

    fecha_solicitud = sol_doc.get("fecha_solicitud") or (
        sol.historial_estados[0].fecha if sol.historial_estados else None
    )
    dictamen = sol_doc.get("dictamen") or {}
    fecha_expedicion = (
        (sol.archivo_generado.fecha_generado if sol.archivo_generado else None)
        or dictamen.get("fecha_dictamen")
    )

    coordinador_nombre = None
    coord_id = None
    for h in reversed(sol_doc.get("historial_estados") or []):
        if h.get("coordinador_id"):
            coord_id = h["coordinador_id"]
            break
    if coord_id:
        coord_doc = await db.usuarios.find_one(
            {"_id": coord_id},
            {"nombre": 1, "apellidos": 1, "perfil_coordinador": 1},
        )
        if coord_doc:
            pc = coord_doc.get("perfil_coordinador") or {}
            coordinador_nombre = (
                f"{coord_doc.get('nombre', '')} {coord_doc.get('apellidos', '')}".strip()
                or pc.get("nombre_completo")
            )

    return VerificacionJustificanteResponse(
        valido=(sol.estado == "aprobado"),
        folio=sol.folio,
        estado=sol.estado,
        nombre_estudiante=sol.nombre_estudiante,
        codigo_estudiante=codigo_est,
        carrera=carrera,
        motivo=sol.motivo,
        fecha_inicio=sol.fecha_inicio,
        fecha_fin=sol.fecha_fin,
        fecha_solicitud=fecha_solicitud,
        fecha_expedicion=fecha_expedicion,
        coordinador=coordinador_nombre,
    )
