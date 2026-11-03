"""
Modelo Pydantic para la colección `catalogo_motivos` de MongoDB.
Catálogo normativo de justificación de inasistencias según el RGEPA (Art. 53).
"""

from typing import Optional
from pydantic import BaseModel, Field
from app.models.usuario import PyObjectId


class CatalogoMotivoInDB(BaseModel):
    """Representa una causa normativa de justificación en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    clave_motivo: str = Field(..., description="Clave única del motivo (ej. SALUD, COMISION_UNIVERSITARIA, FUERZA_MAYOR)")
    descripcion_motivo: str = Field(..., description="Descripción detallada de la causal")
    articulo_rgepa: str = Field(..., description="Artículo y fracción aplicable del RGEPA UdeG")

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}
