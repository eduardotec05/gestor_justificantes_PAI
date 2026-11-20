"""
Router administrativo – /api/v1/admin
Exclusivo para usuarios con rol 'admin'.

Endpoints:
  GET   /stats                  → Resumen analítico global institucional
  GET   /users                  → Listado y búsqueda de usuarios con paginación
  POST  /users                  → Crear nuevo usuario (Coordinador o Administrador)
  PATCH /users/{id}/status      → Activar o suspender cuenta de usuario
  POST  /users/{id}/reset-pass  → Restablecer contraseña de usuario directamente
  GET   /auditoria              → Consulta de bitácora inmutable de auditoría
  GET   /carreras               → Catálogo de carreras institucionales
"""

from datetime import datetime, timezone
import re
from typing import Optional, List, Literal
from fastapi import APIRouter, Depends, HTTPException, Query, status, Request
from motor.motor_asyncio import AsyncIOMotorDatabase
from bson import ObjectId
from pydantic import BaseModel, EmailStr, Field

from app.core.database import get_db
from app.dependencies import require_admin
from app.schemas.auth import UsuarioPublico
from app.services.auth_service import hash_password_async, _usuario_to_public
from app.services.audit_service import log_audit_event

router = APIRouter(prefix="/admin", tags=["Administración"])

# Lista oficial de programas educativos de CUAltos
CARRERAS_CUALTOS = [
    {"clave": "INCO", "nombre": "Ingeniería en Computación", "division": "Ciencias Agropecuarias e Ingenierías"},
    {"clave": "INAG", "nombre": "Ingeniería Agroindustrial", "division": "Ciencias Agropecuarias e Ingenierías"},
    {"clave": "ISPE", "nombre": "Ingeniería en Sistemas Pecuarios", "division": "Ciencias Agropecuarias e Ingenierías"},
    {"clave": "ABOG", "nombre": "Licenciatura en Abogado", "division": "Ciencias Sociales y de la Cultura"},
    {"clave": "ADMN", "nombre": "Licenciatura en Administración", "division": "Ciencias Sociales y de la Cultura"},
    {"clave": "CDEN", "nombre": "Licenciatura en Cirujano Dentista", "division": "Ciencias de la Salud"},
    {"clave": "CONT", "nombre": "Licenciatura en Contaduría Pública", "division": "Ciencias Sociales y de la Cultura"},
    {"clave": "ENFE", "nombre": "Licenciatura en Enfermería", "division": "Ciencias de la Salud"},
    {"clave": "MVET", "nombre": "Licenciatura en Medicina Veterinaria y Zootecnia", "division": "Ciencias Agropecuarias e Ingenierías"},
    {"clave": "MCIR", "nombre": "Licenciatura en Médico Cirujano y Partero", "division": "Ciencias de la Salud"},
    {"clave": "NEGI", "nombre": "Licenciatura en Negocios Internacionales", "division": "Ciencias Sociales y de la Cultura"},
    {"clave": "NUTR", "nombre": "Licenciatura en Nutrición", "division": "Ciencias de la Salud"},
    {"clave": "PSIC", "nombre": "Licenciatura en Psicología", "division": "Ciencias de la Salud"},
    {"clave": "QFB", "nombre": "Licenciatura en Químico Farmacéutico Biólogo", "division": "Ciencias de la Salud"},
]


# ─── Schemas de Administración ────────────────────────────────────────────────

class AdminCreateUserRequest(BaseModel):
    codigo: str = Field(..., min_length=3, max_length=20, description="Código institucional único")
    nombre: str = Field(..., min_length=2, max_length=80)
    apellidos: Optional[str] = Field(default=None, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=64)
    rol: Literal["coordinador", "admin", "estudiante"] = "coordinador"
    carrera: Optional[str] = Field(default=None, max_length=120)


class UpdateUserStatusRequest(BaseModel):
    activo: bool


class AdminResetPasswordRequest(BaseModel):
    nueva_password: str = Field(..., min_length=6, max_length=64)


class UpdateCoordinatorCareerRequest(BaseModel):
    carrera: str = Field(..., min_length=2, max_length=120)


# ─── 1. Estadísticas Globales ─────────────────────────────────────────────────

@router.get("/stats", summary="Métricas analíticas globales para el Administrador")
async def get_admin_stats(
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    col_u = db["usuarios"]
    col_s = db["solicitudes"]

    # Conteo de usuarios por rol
    total_estudiantes = await col_u.count_documents({"rol": {"$in": ["estudiante", "ALUMNO"]}})
    total_coordinadores = await col_u.count_documents({"rol": {"$in": ["coordinador", "COORDINADOR"]}})
    total_admins = await col_u.count_documents({"rol": {"$in": ["admin", "ADMIN"]}})
    usuarios_activos = await col_u.count_documents({"activo": {"$ne": False}})
    usuarios_inactivos = await col_u.count_documents({"activo": False})

    # Conteo de solicitudes por estado
    total_solicitudes = await col_s.count_documents({})
    pendientes = await col_s.count_documents({"estado": {"$in": ["pendiente", "PENDIENTE"]}})
    aprobadas = await col_s.count_documents({"estado": {"$in": ["aprobado", "APROBADA"]}})
    rechazadas = await col_s.count_documents({"estado": {"$in": ["rechazado", "RECHAZADA"]}})
    requiere_cambios = await col_s.count_documents({"estado": {"$in": ["requiere_cambios", "REQUIERE_CAMBIOS"]}})

    # Agregación por Carrera
    pipeline_carreras = [
        {
            "$group": {
                "_id": {
                    "$ifNull": [
                        "$carrera",
                        {
                            "$ifNull": [
                                "$alumno.clave_carrera",
                                "Sin Especificar"
                            ]
                        }
                    ]
                },
                "total": {"$sum": 1},
                "aprobadas": {
                    "$sum": {"$cond": [{"$in": ["$estado", ["aprobado", "APROBADA"]]}, 1, 0]}
                },
                "rechazadas": {
                    "$sum": {"$cond": [{"$in": ["$estado", ["rechazado", "RECHAZADA"]]}, 1, 0]}
                },
                "pendientes": {
                    "$sum": {"$cond": [{"$in": ["$estado", ["pendiente", "PENDIENTE"]]}, 1, 0]}
                },
            }
        },
        {"$sort": {"total": -1}},
        {"$limit": 15}
    ]
    carreras_stats = await col_s.aggregate(pipeline_carreras).to_list(length=20)

    # Agregación por Motivo
    pipeline_motivos = [
        {
            "$group": {
                "_id": {
                    "$ifNull": [
                        "$motivo_str",
                        {
                            "$ifNull": [
                                "$motivo.descripcion_motivo",
                                {"$ifNull": ["$motivo", "Otro"]}
                            ]
                        }
                    ]
                },
                "total": {"$sum": 1}
            }
        },
        {"$sort": {"total": -1}},
        {"$limit": 10}
    ]
    motivos_stats = await col_s.aggregate(pipeline_motivos).to_list(length=10)

    return {
        "usuarios": {
            "total": total_estudiantes + total_coordinadores + total_admins,
            "estudiantes": total_estudiantes,
            "coordinadores": total_coordinadores,
            "administradores": total_admins,
            "activos": usuarios_activos,
            "inactivos": usuarios_inactivos,
        },
        "solicitudes": {
            "total": total_solicitudes,
            "pendientes": pendientes,
            "aprobadas": aprobadas,
            "rechazadas": rechazadas,
            "requiere_cambios": requiere_cambios,
            "tasa_aprobacion": round((aprobadas / total_solicitudes * 100), 1) if total_solicitudes > 0 else 0,
        },
        "por_carrera": [
            {
                "carrera": item["_id"] or "Sin Carrera",
                "total": item["total"],
                "aprobadas": item["aprobadas"],
                "rechazadas": item["rechazadas"],
                "pendientes": item["pendientes"],
            }
            for item in carreras_stats
        ],
        "por_motivo": [
            {
                "motivo": str(item["_id"]).replace("_", " ").capitalize(),
                "total": item["total"]
            }
            for item in motivos_stats
        ],
    }


# ─── 2. Gestión de Usuarios ───────────────────────────────────────────────────

@router.get("/users", summary="Listar usuarios con filtros y paginación")
async def get_admin_users(
    rol: Optional[str] = Query(None, description="Filtrar por rol (estudiante, coordinador, admin)"),
    activo: Optional[bool] = Query(None, description="Filtrar por estado activo"),
    carrera: Optional[str] = Query(None, description="Filtrar por nombre de carrera"),
    search: Optional[str] = Query(None, description="Búsqueda por nombre, código o email"),
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    col = db["usuarios"]
    query: dict = {}

    if rol:
        rol_map = {
            "estudiante": ["estudiante", "ALUMNO"],
            "coordinador": ["coordinador", "COORDINADOR"],
            "admin": ["admin", "ADMIN"],
        }
        query["rol"] = {"$in": rol_map.get(rol.lower(), [rol])}

    if activo is not None:
        if activo:
            query["activo"] = {"$ne": False}
        else:
            query["activo"] = False

    if carrera:
        query["$or"] = [
            {"carrera": carrera},
            {"perfil_alumno.nombre_carrera": carrera},
            {"perfil_coordinador.clave_carrera": carrera},
        ]

    if search and search.strip():
        term = re.escape(search.strip())
        regex = {"$regex": term, "$options": "i"}
        search_or = [
            {"nombre": regex},
            {"apellidos": regex},
            {"email": regex},
            {"correo_institucional": regex},
            {"codigo_estudiante": regex},
            {"perfil_alumno.codigo_estudiante": regex},
            {"perfil_coordinador.codigo_coordinador": regex},
            {"perfil_alumno.nombre_completo": regex},
            {"perfil_coordinador.nombre_completo": regex},
        ]
        if "$or" in query:
            query = {"$and": [{"$or": query.pop("$or")}, {"$or": search_or}]}
        else:
            query["$or"] = search_or

    total = await col.count_documents(query)
    skip = (page - 1) * limit
    cursor = col.find(query).sort("_id", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)

    items = [_usuario_to_public(doc) for doc in docs]
    return {
        "total": total,
        "page": page,
        "limit": limit,
        "pages": max(1, (total + limit - 1) // limit),
        "items": items,
    }


@router.post("/users", summary="Crear un usuario institucional (Coordinador / Admin)")
async def create_admin_user(
    data: AdminCreateUserRequest,
    request: Request,
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    col = db["usuarios"]
    now = datetime.now(timezone.utc)
    email_clean = data.email.strip().lower()
    codigo_clean = data.codigo.strip()

    # Validar duplicados
    existe = await col.find_one({
        "$or": [
            {"email": email_clean},
            {"correo_institucional": email_clean},
            {"codigo_estudiante": codigo_clean},
            {"perfil_alumno.codigo_estudiante": codigo_clean},
            {"perfil_coordinador.codigo_coordinador": codigo_clean},
        ]
    })
    if existe:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con este correo electrónico o código institucional."
        )

    hashed_pwd = await hash_password_async(data.password)

    user_doc = {
        "codigo_estudiante": codigo_clean,
        "nombre": data.nombre.strip(),
        "apellidos": (data.apellidos or "").strip(),
        "email": email_clean,
        "correo_institucional": email_clean,
        "password": hashed_pwd,
        "contrasena_hash": hashed_pwd,
        "rol": data.rol,
        "carrera": data.carrera,
        "activo": True,
        "fecha_registro": now,
        "creado_en": now,
        "creado_por": ObjectId(current_user.id),
    }

    if data.rol == "coordinador":
        user_doc["perfil_coordinador"] = {
            "codigo_coordinador": codigo_clean,
            "nombre_completo": f"{data.nombre} {data.apellidos or ''}".strip(),
            "clave_carrera": data.carrera or "CUAltos",
            "departamento": "División de Ciencias de CUAltos",
        }
    elif data.rol == "estudiante":
        user_doc["perfil_alumno"] = {
            "codigo_estudiante": codigo_clean,
            "nombre_completo": f"{data.nombre} {data.apellidos or ''}".strip(),
            "clave_carrera": data.carrera or "CUAltos",
            "nombre_carrera": data.carrera or "CUAltos",
            "ciclo_ingreso": f"{now.year}{'A' if now.month <= 6 else 'B'}",
            "total_dias_justificados_acumulados": 0,
        }

    res = await col.insert_one(user_doc)
    created = await col.find_one({"_id": res.inserted_id})

    # Auditoría
    client_ip = request.headers.get("x-forwarded-for") or (request.client.host if request.client else "unknown")
    log_audit_event(
        db=db,
        tipo_evento="USUARIO_CREADO_POR_ADMIN",
        ip_origen=client_ip,
        id_usuario=current_user.id,
        correo_usuario=current_user.email,
        detalles_accion={
            "nuevo_usuario_id": str(res.inserted_id),
            "codigo": codigo_clean,
            "email": email_clean,
            "rol": data.rol,
            "carrera": data.carrera,
        }
    )

    return _usuario_to_public(created)


@router.patch("/users/{user_id}/status", summary="Activar o desactivar cuenta de usuario")
async def toggle_user_status(
    user_id: str,
    data: UpdateUserStatusRequest,
    request: Request,
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="ID de usuario inválido.")

    if user_id == current_user.id and not data.activo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes desactivar tu propia cuenta de Administrador."
        )

    col = db["usuarios"]
    doc = await col.find_one({"_id": ObjectId(user_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    await col.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {"activo": data.activo, "actualizado_en": datetime.now(timezone.utc)}}
    )

    client_ip = request.headers.get("x-forwarded-for") or (request.client.host if request.client else "unknown")
    log_audit_event(
        db=db,
        tipo_evento="ESTADO_USUARIO_CAMBIADO",
        ip_origen=client_ip,
        id_usuario=current_user.id,
        correo_usuario=current_user.email,
        detalles_accion={
            "afectado_id": user_id,
            "afectado_email": doc.get("email") or doc.get("correo_institucional"),
            "nuevo_estado": "activo" if data.activo else "inactivo",
        }
    )

    updated = await col.find_one({"_id": ObjectId(user_id)})
    return _usuario_to_public(updated)


@router.post("/users/{user_id}/reset-password", summary="Restablecer contraseña de un usuario directamente")
async def admin_reset_password(
    user_id: str,
    data: AdminResetPasswordRequest,
    request: Request,
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="ID de usuario inválido.")

    col = db["usuarios"]
    doc = await col.find_one({"_id": ObjectId(user_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Usuario no encontrado.")

    hashed = await hash_password_async(data.nueva_password)
    await col.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {
            "password": hashed,
            "contrasena_hash": hashed,
            "actualizado_en": datetime.now(timezone.utc),
        }}
    )

    client_ip = request.headers.get("x-forwarded-for") or (request.client.host if request.client else "unknown")
    log_audit_event(
        db=db,
        tipo_evento="PASSWORD_RESTABLECIDO_POR_ADMIN",
        ip_origen=client_ip,
        id_usuario=current_user.id,
        correo_usuario=current_user.email,
        detalles_accion={
            "afectado_id": user_id,
            "afectado_email": doc.get("email") or doc.get("correo_institucional"),
        }
    )

    return {"message": "Contraseña actualizada exitosamente por el administrador."}


# ─── 3. Bitácora de Auditoría ─────────────────────────────────────────────────

@router.get("/auditoria", summary="Consultar bitácora inmutable de eventos de auditoría")
async def get_audit_logs(
    tipo: Optional[str] = Query(None, description="Filtrar por tipo de evento"),
    search: Optional[str] = Query(None, description="Buscar por correo o texto"),
    page: int = Query(1, ge=1),
    limit: int = Query(25, ge=1, le=100),
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    col = db["auditoria_logs"]
    query: dict = {}

    if tipo:
        query["tipo_evento"] = tipo

    if search and search.strip():
        term = re.escape(search.strip())
        query["$or"] = [
            {"correo_usuario": {"$regex": term, "$options": "i"}},
            {"tipo_evento": {"$regex": term, "$options": "i"}},
            {"ip_origen": {"$regex": term, "$options": "i"}},
        ]

    total = await col.count_documents(query)
    skip = (page - 1) * limit
    cursor = col.find(query).sort("marca_tiempo_utc", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)

    results = []
    for d in docs:
        d["id"] = str(d["_id"])
        del d["_id"]
        if d.get("id_usuario"):
            d["id_usuario"] = str(d["id_usuario"])
        results.append(d)

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "pages": max(1, (total + limit - 1) // limit),
        "items": results,
    }


# ─── 4. Catálogo de Carreras ──────────────────────────────────────────────────

@router.get("/carreras", summary="Obtener catálogo de programas educativos de CUAltos")
async def get_carreras(
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    col = db["carreras"]
    docs = await col.find({}).to_list(length=100)
    if not docs:
        return CARRERAS_CUALTOS

    return [
        {
            "id": str(d["_id"]),
            "clave": d.get("clave_carrera") or d.get("clave"),
            "nombre": d.get("nombre_carrera") or d.get("nombre"),
            "division": d.get("division_departamento") or d.get("division"),
        }
        for d in docs
    ]


# ─── 5. Gestión Específica de Coordinadores ───────────────────────────────────

@router.get("/coordinadores", summary="Listar coordinadores agrupados por carrera de CUAltos")
async def get_coordinadores_list(
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    col = db["usuarios"]
    coords = await col.find({"rol": {"$in": ["coordinador", "COORDINADOR"]}}).sort("nombre", 1).to_list(length=300)

    carreras_col = db["carreras"]
    carreras_docs = await carreras_col.find({}).to_list(length=100)
    carreras_list = [
        {
            "clave": d.get("clave_carrera") or d.get("clave"),
            "nombre": d.get("nombre_carrera") or d.get("nombre"),
            "division": d.get("division_departamento") or d.get("division"),
        }
        for d in carreras_docs
    ] if carreras_docs else CARRERAS_CUALTOS

    carreras_map = {}
    for c in carreras_list:
        carreras_map[c["nombre"]] = {
            "clave": c.get("clave", ""),
            "nombre": c["nombre"],
            "division": c.get("division", "División Académica"),
            "coordinador": None,
        }

    coordinadores_public = []
    unassigned = []

    for doc in coords:
        u = _usuario_to_public(doc)
        pc = doc.get("perfil_coordinador") or {}
        carrera_asig = doc.get("carrera") or pc.get("clave_carrera") or pc.get("nombre_carrera")

        coord_info = {
            "id": u.id,
            "codigo": u.codigo_estudiante,
            "nombre": u.nombre,
            "apellidos": u.apellidos,
            "email": u.email,
            "carrera": carrera_asig,
            "activo": u.activo,
            "foto_perfil": u.foto_perfil,
            "ultimo_login": doc.get("ultimo_login"),
        }
        coordinadores_public.append(coord_info)

        if carrera_asig and carrera_asig in carreras_map:
            carreras_map[carrera_asig]["coordinador"] = coord_info
        else:
            unassigned.append(coord_info)

    total_carreras = len(carreras_list)
    cubiertas = sum(1 for c in carreras_map.values() if c["coordinador"] is not None)

    return {
        "cobertura": {
            "total_carreras": total_carreras,
            "carreras_cubiertas": cubiertas,
            "carreras_vacantes": max(0, total_carreras - cubiertas),
            "total_coordinadores": len(coordinadores_public),
        },
        "carreras": list(carreras_map.values()),
        "coordinadores": coordinadores_public,
        "sin_carrera": unassigned,
    }


@router.patch("/coordinadores/{user_id}/carrera", summary="Reasignar carrera oficial a un coordinador")
async def update_coordinator_career(
    user_id: str,
    data: UpdateCoordinatorCareerRequest,
    request: Request,
    current_user: UsuarioPublico = Depends(require_admin),
    db: AsyncIOMotorDatabase = Depends(get_db),
):
    if not ObjectId.is_valid(user_id):
        raise HTTPException(status_code=400, detail="ID de coordinador inválido.")

    col = db["usuarios"]
    doc = await col.find_one({"_id": ObjectId(user_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Coordinador no encontrado.")

    nueva_carrera = data.carrera.strip()
    await col.update_one(
        {"_id": ObjectId(user_id)},
        {"$set": {
            "carrera": nueva_carrera,
            "perfil_coordinador.clave_carrera": nueva_carrera,
            "actualizado_en": datetime.now(timezone.utc),
        }}
    )

    client_ip = request.headers.get("x-forwarded-for") or (request.client.host if request.client else "unknown")
    log_audit_event(
        db=db,
        tipo_evento="COORDINADOR_CARRERA_ACTUALIZADA",
        ip_origen=client_ip,
        id_usuario=current_user.id,
        correo_usuario=current_user.email,
        detalles_accion={
            "coordinador_id": user_id,
            "codigo": doc.get("codigo_estudiante"),
            "carrera_anterior": doc.get("carrera"),
            "carrera_nueva": nueva_carrera,
        }
    )

    updated = await col.find_one({"_id": ObjectId(user_id)})
    return _usuario_to_public(updated)

