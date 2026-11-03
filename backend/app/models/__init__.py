# Package app.models - SIJAF MongoDB Models

from app.models.usuario import UsuarioInDB, PerfilAlumno, PerfilCoordinador, PyObjectId
from app.models.solicitud import (
    SolicitudInDB,
    Evidencia,
    HistorialEstado,
    ArchivoGenerado,
    AlumnoSnapshot,
    CoordinadorSnapshot,
    MotivoSnapshot,
    PeriodoFalta,
    Dictamen,
    OficioOficial,
)
from app.models.carrera import CarreraInDB
from app.models.motivo import CatalogoMotivoInDB
from app.models.auditoria import AuditoriaLogInDB

__all__ = [
    "PyObjectId",
    "UsuarioInDB",
    "PerfilAlumno",
    "PerfilCoordinador",
    "SolicitudInDB",
    "Evidencia",
    "HistorialEstado",
    "ArchivoGenerado",
    "AlumnoSnapshot",
    "CoordinadorSnapshot",
    "MotivoSnapshot",
    "PeriodoFalta",
    "Dictamen",
    "OficioOficial",
    "CarreraInDB",
    "CatalogoMotivoInDB",
    "AuditoriaLogInDB",
]
