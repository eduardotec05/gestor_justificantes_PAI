"""
Modelos Pydantic que mapean la colección `usuarios` de MongoDB.
Adaptado al diseño normalizado/polimórfico de SIJAF S11 P05 manteniendo compatibilidad hacia atrás.

Roles institucionales permitidos: ALUMNO | COORDINADOR | ADMIN (también estudiante | coordinador | admin)
"""

from datetime import datetime, timezone
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field, model_validator
from bson import ObjectId


# ─── Helper para ObjectId ─────────────────────────────────────────────────────

class PyObjectId(str):
    """Serializa ObjectId de MongoDB a string en las respuestas JSON."""

    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, value, _info=None):
        if isinstance(value, ObjectId):
            return str(value)
        if ObjectId.is_valid(value):
            return str(value)
        raise ValueError(f"Invalid ObjectId: {value}")

    @classmethod
    def __get_pydantic_core_schema__(cls, source, handler):
        from pydantic_core import core_schema
        return core_schema.no_info_plain_validator_function(cls.validate)


# ─── Subdocumentos de Perfil Especializado (SIJAF S11 P05) ─────────────────────

class PerfilAlumno(BaseModel):
    """Especialización 1:1 de usuario para Alumnos."""
    codigo_estudiante: str
    nombre_completo: str
    id_carrera: Optional[PyObjectId] = None
    clave_carrera: Optional[str] = None
    nombre_carrera: Optional[str] = None
    ciclo_ingreso: Optional[str] = None
    total_dias_justificados_acumulados: int = 0

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class PerfilCoordinador(BaseModel):
    """Especialización 1:1 de usuario para Coordinadores de Carrera."""
    codigo_coordinador: str
    nombre_completo: str
    id_carrera_asignada: Optional[PyObjectId] = None
    clave_carrera: Optional[str] = None
    departamento: Optional[str] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


# ─── Documento completo de usuario (interno) ──────────────────────────────────

class UsuarioInDB(BaseModel):
    """Representa el documento polimórfico de usuario tal como se almacena en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    # Identidad y Autenticación Oficial SIJAF S11 P05
    correo_institucional: Optional[EmailStr] = None
    contrasena_hash: Optional[str] = None
    rol: Literal["ALUMNO", "COORDINADOR", "ADMIN", "estudiante", "coordinador", "admin"] = "ALUMNO"
    activo: bool = True
    fecha_registro: Optional[datetime] = None
    ultimo_login: Optional[datetime] = None

    # Perfiles Embebidos Polimórficos
    perfil_alumno: Optional[PerfilAlumno] = None
    perfil_coordinador: Optional[PerfilCoordinador] = None

    # Campos de compatibilidad con versión inicial del API
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    codigo_estudiante: Optional[str] = None
    nombre: Optional[str] = None
    apellidos: Optional[str] = None
    carrera: Optional[str] = None
    zona_horaria: Optional[str] = None
    creado_en: Optional[datetime] = None
    foto_perfil: Optional[str] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}

    @model_validator(mode="before")
    @classmethod
    def sync_sijaf_fields(cls, values: dict):
        if not isinstance(values, dict):
            return values

        # 1. Sincronizar email / correo_institucional
        email_val = values.get("correo_institucional") or values.get("email")
        if email_val:
            values["correo_institucional"] = email_val
            values["email"] = email_val

        # 2. Sincronizar password / contrasena_hash
        pwd_val = values.get("contrasena_hash") or values.get("password")
        if pwd_val:
            values["contrasena_hash"] = pwd_val
            values["password"] = pwd_val

        # 3. Sincronizar fecha_registro / creado_en
        date_val = values.get("fecha_registro") or values.get("creado_en")
        if not date_val:
            date_val = datetime.now(timezone.utc)
        values["fecha_registro"] = date_val
        values["creado_en"] = date_val

        # 4. Sincronizar subdocumento de perfil de Alumno
        rol_val = str(values.get("rol", "")).upper()
        if rol_val in ["ALUMNO", "ESTUDIANTE"]:
            if not values.get("perfil_alumno"):
                cod = values.get("codigo_estudiante", "")
                nom = values.get("nombre", "")
                if values.get("apellidos"):
                    nom = f"{nom} {values['apellidos']}".strip()
                if cod or nom:
                    values["perfil_alumno"] = {
                        "codigo_estudiante": cod,
                        "nombre_completo": nom or "Estudiante",
                        "clave_carrera": values.get("carrera"),
                        "nombre_carrera": values.get("carrera"),
                        "total_dias_justificados_acumulados": 0
                    }
            elif values.get("perfil_alumno") and isinstance(values["perfil_alumno"], dict):
                p = values["perfil_alumno"]
                if not values.get("codigo_estudiante"):
                    values["codigo_estudiante"] = p.get("codigo_estudiante")
                if not values.get("nombre"):
                    values["nombre"] = p.get("nombre_completo")
                if not values.get("carrera"):
                    values["carrera"] = p.get("nombre_carrera") or p.get("clave_carrera")

        # 5. Sincronizar subdocumento de perfil de Coordinador
        elif rol_val in ["COORDINADOR"]:
            if not values.get("perfil_coordinador"):
                cod = values.get("codigo_estudiante") or values.get("codigo_coordinador", "")
                nom = values.get("nombre", "")
                if values.get("apellidos"):
                    nom = f"{nom} {values['apellidos']}".strip()
                if cod or nom:
                    values["perfil_coordinador"] = {
                        "codigo_coordinador": cod,
                        "nombre_completo": nom or "Coordinador",
                        "clave_carrera": values.get("carrera"),
                        "departamento": values.get("departamento", "Departamento Académico")
                    }
            elif values.get("perfil_coordinador") and isinstance(values["perfil_coordinador"], dict):
                p = values["perfil_coordinador"]
                if not values.get("codigo_estudiante"):
                    values["codigo_estudiante"] = p.get("codigo_coordinador")
                if not values.get("nombre"):
                    values["nombre"] = p.get("nombre_completo")
                if not values.get("carrera"):
                    values["carrera"] = p.get("clave_carrera")

        return values
