"""
Schemas Pydantic para los endpoints de Solicitudes.
"""

from datetime import datetime
from typing import Optional, List, Literal
from pydantic import BaseModel, Field

# ─── REQUEST SCHEMAS ──────────────────────────────────────────────────────────

class SolicitudCreate(BaseModel):
    """Datos necesarios para crear una nueva solicitud de justificante."""
    motivo: Literal["enfermedad", "comision_academica", "fuerza_mayor"] = Field(
        ...,
        examples=["enfermedad"],
        description="Motivos válidos según el RGEPA: Enfermedad, Comisión académica o Fuerza Mayor.",
    )
    descripcion: Optional[str] = Field(None, max_length=500, examples=["Me enfermé de COVID-19."])
    fecha_inicio: datetime
    fecha_fin: datetime

class SolicitudUpdateEstado(BaseModel):
    """Datos que envía el coordinador para cambiar el estado de una solicitud."""
    estado: Literal["aprobado", "rechazado", "requiere_cambios"]
    comentario: Optional[str] = None


# ─── RESPONSE SCHEMAS ─────────────────────────────────────────────────────────

class EvidenciaResponse(BaseModel):
    ruta_imagen: str
    nombre_original: str
    tipo_archivo: str
    fecha_subida: datetime

class HistorialEstadoResponse(BaseModel):
    estado: str
    accion: str
    comentario: Optional[str] = None
    fecha: datetime

class ArchivoGeneradoResponse(BaseModel):
    ruta_archivo: str
    fecha_generado: datetime

class SolicitudResponse(BaseModel):
    """Respuesta que se devuelve al frontend con los datos de la solicitud."""
    id: str
    folio: str
    estudiante_id: str
    nombre_estudiante: str
    codigo_estudiante: Optional[str] = None
    carrera: Optional[str] = None
    motivo: str
    descripcion: Optional[str] = None
    fecha_inicio: datetime
    fecha_fin: datetime
    estado: str
    evidencias: List[EvidenciaResponse] = []
    historial_estados: List[HistorialEstadoResponse] = []
    archivo_generado: Optional[ArchivoGeneradoResponse] = None
    foto_perfil: Optional[str] = None

    model_config = {"from_attributes": True}


class VerificacionJustificanteResponse(BaseModel):
    """Respuesta pública para validar la autenticidad de un justificante vía QR."""
    valido: bool
    folio: str
    estado: str
    nombre_estudiante: str
    codigo_estudiante: Optional[str] = None
    carrera: Optional[str] = None
    motivo: str
    fecha_inicio: datetime
    fecha_fin: datetime
    fecha_solicitud: Optional[datetime] = None
    fecha_expedicion: Optional[datetime] = None
    coordinador: Optional[str] = None
