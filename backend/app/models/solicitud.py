"""
Modelos Pydantic que mapean la colección `solicitudes` de MongoDB.
"""

from datetime import datetime
from typing import Optional, List, Literal
from pydantic import BaseModel, Field
from app.models.usuario import PyObjectId

# ─── Subdocumentos ────────────────────────────────────────────────────────────

class Evidencia(BaseModel):
    ruta_imagen: str
    nombre_original: str
    tipo_archivo: str
    fecha_subida: datetime = Field(default_factory=datetime.utcnow)

class HistorialEstado(BaseModel):
    estado: str
    accion: str
    comentario: Optional[str] = None
    coordinador_id: Optional[PyObjectId] = None
    fecha: datetime = Field(default_factory=datetime.utcnow)

class ArchivoGenerado(BaseModel):
    ruta_archivo: str
    fecha_generado: datetime = Field(default_factory=datetime.utcnow)


# ─── Documento completo de solicitud (interno) ────────────────────────────────

class SolicitudInDB(BaseModel):
    """Representa el documento tal como se almacena en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    folio: str
    estudiante_id: PyObjectId
    nombre_estudiante: str
    codigo_estudiante: Optional[str] = None
    carrera: Optional[str] = None
    motivo: str
    descripcion: Optional[str] = None
    fecha_inicio: datetime
    fecha_fin: datetime
    estado: Literal["pendiente", "aprobado", "rechazado", "requiere_cambios"] = "pendiente"
    evidencias: List[Evidencia] = Field(default_factory=list)
    historial_estados: List[HistorialEstado] = Field(default_factory=list)
    archivo_generado: Optional[ArchivoGenerado] = None
    foto_perfil: Optional[str] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}
