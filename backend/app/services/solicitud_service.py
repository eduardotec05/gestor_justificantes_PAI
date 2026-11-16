"""
Servicios para la gestión de solicitudes.
Contiene la lógica de negocio y las consultas a la base de datos.
"""

from datetime import datetime, timezone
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
        for sol in solicitudes:
            est_id = sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
            u = user_map.get(est_id)
            if u:
                if u.get("foto_perfil"):
                    sol["foto_perfil"] = f"http://localhost:8000/uploads/avatars/{u['foto_perfil']}"
                pa = u.get("perfil_alumno") or {}
                sol["carrera"] = u.get("carrera") or pa.get("nombre_carrera") or pa.get("clave_carrera")
                sol["codigo_estudiante"] = u.get("codigo_estudiante") or pa.get("codigo_estudiante")

    return [SolicitudInDB(**sol) for sol in solicitudes]


async def get_todas_solicitudes(db: AsyncIOMotorDatabase, carrera: Optional[str] = None) -> List[SolicitudInDB]:
    """Obtiene todas las solicitudes (para el coordinador). Filtra por carrera si se especifica."""
    query = {}
    if carrera:
        # Encontrar todos los usuarios de la carrera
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
        users = await cursor_users.to_list(length=None)
        user_ids = [u["_id"] for u in users]
        # Si no hay usuarios en esa carrera, no habrá solicitudes
        if not user_ids:
            return []
        query["$or"] = [
            {"estudiante_id": {"$in": user_ids}},
            {"alumno.id_usuario": {"$in": user_ids}},
        ]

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
        for sol in solicitudes:
            est_id = sol.get("estudiante_id") or (sol.get("alumno") or {}).get("id_usuario")
            u = user_map.get(est_id)
            if u:
                if u.get("foto_perfil"):
                    sol["foto_perfil"] = f"http://localhost:8000/uploads/avatars/{u['foto_perfil']}"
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
                generar_pdf_justificante(
                    folio=folio_val,
                    nombre_estudiante=sol_doc.get("nombre_estudiante") or (sol_doc.get("alumno") or {}).get("nombre_completo", "Estudiante"),
                    codigo_estudiante=estudiante.get("codigo_estudiante") or pa.get("codigo_estudiante", "N/A"),
                    carrera=estudiante.get("carrera") or pa.get("nombre_carrera", "N/A"),
                    motivo=motivo_texto,
                    fecha_inicio=sol_doc.get("fecha_inicio") or periodo.get("fecha_inicio"),
                    fecha_fin=sol_doc.get("fecha_fin") or periodo.get("fecha_fin"),
                    nombre_coordinador=nombre_coord,
                    output_path=output_path
                )
                
                update_data["archivo_generado"] = {
                    "ruta_archivo": f"/{output_path}",
                    "fecha_generado": now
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
