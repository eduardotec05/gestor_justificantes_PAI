"""
Modelos Pydantic que mapean exactamente la colección `usuarios` de MongoDB.

Roles permitidos: estudiante | coordinador | admin
"""

from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field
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


# ─── Documento completo de usuario (interno) ──────────────────────────────────

class UsuarioInDB(BaseModel):
    """Representa el documento tal como se almacena en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    codigo_estudiante: str
    nombre: str
    apellidos: Optional[str] = None
    email: EmailStr
    password: str              # hash bcrypt
    rol: Literal["estudiante", "coordinador", "admin"]
    carrera: Optional[str] = None
    zona_horaria: Optional[str] = None
    activo: bool = True
    creado_en: Optional[datetime] = None
    foto_perfil: Optional[str] = None   # ruta relativa dentro de uploads/avatars/

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}
