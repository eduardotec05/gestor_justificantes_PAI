"""
Modelo Pydantic para la colección `carreras` de MongoDB.
Catálogo institucional de carreras de CUAltos (UdeG).
"""

from typing import Optional
from pydantic import BaseModel, Field
from app.models.usuario import PyObjectId


class CarreraInDB(BaseModel):
    """Representa una carrera institucional tal como se almacena en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")
    clave_carrera: str = Field(..., description="Clave única oficial de la carrera (ej. INCO, MCP, ABOG)")
    nombre_carrera: str = Field(..., description="Nombre oficial completo del programa educativo")
    division_departamento: str = Field(..., description="División o departamento al que pertenece")

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}
