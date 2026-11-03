"""
Modelo Pydantic para la colección `auditoria_logs` de MongoDB.
Trazabilidad y registro inmutable de acciones (ISO/IEC 25010 y LGPDPPSO).
"""

from datetime import datetime, timezone
from typing import Optional, Any
from pydantic import BaseModel, Field
from app.models.usuario import PyObjectId


class AuditoriaLogInDB(BaseModel):
    """Representa un registro de auditoría en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    id_usuario: Optional[PyObjectId] = Field(default=None, description="ID del usuario que ejecutó la acción (si aplica)")
    correo_usuario: Optional[str] = Field(default=None, description="Correo del usuario para auditoría rápida")
    marca_tiempo_utc: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), description="Marca de tiempo UTC")
    tipo_evento: str = Field(..., description="Tipo de evento (LOGIN, CREACION_SOLICITUD, DICTAMEN, etc.)")
    ip_origen: str = Field(..., description="Dirección IP de origen de la solicitud")
    detalles_accion: Any = Field(..., description="Detalles o payload estructurado de la acción")

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}
