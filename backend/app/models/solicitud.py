"""
Modelos Pydantic que mapean la colección `solicitudes` de MongoDB.
Adaptado a la estructura de expediente y justificante de SIJAF S11 P05.
"""

from datetime import datetime, timezone
from typing import Optional, List, Literal
from pydantic import BaseModel, Field, model_validator
from app.models.usuario import PyObjectId


# ─── Subdocumentos de Solicitud (SIJAF S11 P05) ───────────────────────────────

class AlumnoSnapshot(BaseModel):
    """Snapshot inmutable de datos del alumno al momento de solicitar."""
    id_usuario: PyObjectId
    codigo_estudiante: str
    nombre_completo: str
    correo_institucional: Optional[str] = None
    clave_carrera: Optional[str] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class CoordinadorSnapshot(BaseModel):
    """Snapshot del coordinador asignado o dictaminador."""
    id_usuario: PyObjectId
    codigo_coordinador: Optional[str] = None
    nombre_completo: str

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class MotivoSnapshot(BaseModel):
    """Snapshot del motivo normativo según RGEPA Art. 53."""
    id_motivo: Optional[PyObjectId] = None
    clave_motivo: Optional[str] = None
    descripcion_motivo: str
    articulo_rgepa: Optional[str] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class PeriodoFalta(BaseModel):
    """Rango de fechas y días lectivos de inasistencia."""
    fecha_inicio: datetime
    fecha_fin: datetime
    total_dias_falta: int = 1

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class Dictamen(BaseModel):
    """Resolución dictaminada por el coordinador."""
    comentario: Optional[str] = None
    fecha_dictamen: Optional[datetime] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class OficioOficial(BaseModel):
    """Oficio resolutivo oficial con validación QR y sello digital inmutable."""
    folio_oficial_inmutable: str
    fecha_emision: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    url_codigo_qr: str
    articulo_aplicado_rgepa: str
    sello_digital: str
    es_valido: bool = True

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class Evidencia(BaseModel):
    """Evidencia digital / comprobante adjunto."""
    nombre_archivo_original: Optional[str] = None
    nombre_original: Optional[str] = None  # compatibilidad
    tipo_mime: Optional[str] = None
    tipo_archivo: Optional[str] = None     # compatibilidad
    tamano_bytes: Optional[int] = None
    ruta_almacenamiento: Optional[str] = None
    ruta_imagen: Optional[str] = None      # compatibilidad
    hash_sha256: Optional[str] = None
    fecha_carga: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    fecha_subida: Optional[datetime] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}

    @model_validator(mode="before")
    @classmethod
    def sync_evidencia(cls, v: dict):
        if not isinstance(v, dict):
            return v
        if not v.get("nombre_archivo_original") and v.get("nombre_original"):
            v["nombre_archivo_original"] = v["nombre_original"]
        if not v.get("nombre_original") and v.get("nombre_archivo_original"):
            v["nombre_original"] = v["nombre_archivo_original"]

        if not v.get("tipo_mime") and v.get("tipo_archivo"):
            v["tipo_mime"] = v["tipo_archivo"]
        if not v.get("tipo_archivo") and v.get("tipo_mime"):
            v["tipo_archivo"] = v["tipo_mime"]

        if not v.get("ruta_almacenamiento") and v.get("ruta_imagen"):
            v["ruta_almacenamiento"] = v["ruta_imagen"]
        if not v.get("ruta_imagen") and v.get("ruta_almacenamiento"):
            v["ruta_imagen"] = v["ruta_almacenamiento"]

        if not v.get("hash_sha256"):
            v["hash_sha256"] = "PENDIENTE"
        if not v.get("tamano_bytes"):
            v["tamano_bytes"] = 0

        return v


class HistorialEstado(BaseModel):
    estado: str
    accion: str
    comentario: Optional[str] = None
    coordinador_id: Optional[PyObjectId] = None
    fecha: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


class ArchivoGenerado(BaseModel):
    ruta_archivo: str
    fecha_generado: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}


# ─── Documento completo de solicitud (interno) ────────────────────────────────

class SolicitudInDB(BaseModel):
    """Representa el documento de solicitud/expediente en MongoDB."""

    id: Optional[PyObjectId] = Field(default=None, alias="_id")

    # Identificación Oficial SIJAF S11 P05
    folio_solicitud: Optional[str] = None
    folio: Optional[str] = None  # compatibilidad
    alumno: Optional[AlumnoSnapshot] = None
    coordinador_dictaminador: Optional[CoordinadorSnapshot] = None
    motivo_snapshot: Optional[MotivoSnapshot] = None
    ciclo_escolar: Optional[str] = None
    fecha_solicitud: Optional[datetime] = None
    periodo_falta: Optional[PeriodoFalta] = None
    descripcion_falta: Optional[str] = None
    estado: Literal[
        "PENDIENTE", "APROBADA", "RECHAZADA", "REQUIERE_CAMBIOS", "CANCELADA",
        "pendiente", "aprobado", "rechazado", "requiere_cambios"
    ] = "PENDIENTE"
    dias_habiles_transcurridos: int = 0
    dictamen: Optional[Dictamen] = None
    evidencias: List[Evidencia] = Field(default_factory=list)
    oficio_oficial: Optional[OficioOficial] = None

    # Compatibilidad con API actual
    estudiante_id: Optional[PyObjectId] = None
    nombre_estudiante: Optional[str] = None
    codigo_estudiante: Optional[str] = None
    carrera: Optional[str] = None
    motivo: Optional[str] = None
    descripcion: Optional[str] = None
    fecha_inicio: Optional[datetime] = None
    fecha_fin: Optional[datetime] = None
    historial_estados: List[HistorialEstado] = Field(default_factory=list)
    archivo_generado: Optional[ArchivoGenerado] = None
    foto_perfil: Optional[str] = None

    model_config = {"populate_by_name": True, "arbitrary_types_allowed": True}

    @model_validator(mode="before")
    @classmethod
    def sync_solicitud_fields(cls, v: dict):
        if not isinstance(v, dict):
            return v

        # 1. Folio
        fol = v.get("folio_solicitud") or v.get("folio")
        v["folio_solicitud"] = fol
        v["folio"] = fol

        # 2. Fechas de falta
        f_ini = None
        f_fin = None
        if v.get("periodo_falta") and isinstance(v["periodo_falta"], dict):
            f_ini = v["periodo_falta"].get("fecha_inicio")
            f_fin = v["periodo_falta"].get("fecha_fin")
            if not v.get("fecha_inicio"):
                v["fecha_inicio"] = f_ini
            if not v.get("fecha_fin"):
                v["fecha_fin"] = f_fin
        else:
            f_ini = v.get("fecha_inicio")
            f_fin = v.get("fecha_fin")
            if f_ini and f_fin:
                v["periodo_falta"] = {
                    "fecha_inicio": f_ini,
                    "fecha_fin": f_fin,
                    "total_dias_falta": 1
                }

        # 3. Alumno snapshot
        if not v.get("alumno") and v.get("estudiante_id"):
            v["alumno"] = {
                "id_usuario": v["estudiante_id"],
                "codigo_estudiante": v.get("codigo_estudiante") or "S/C",
                "nombre_completo": v.get("nombre_estudiante") or "Estudiante",
                "clave_carrera": v.get("carrera")
            }
        elif v.get("alumno") and isinstance(v["alumno"], dict):
            al = v["alumno"]
            if not v.get("estudiante_id"):
                v["estudiante_id"] = al.get("id_usuario")
            if not v.get("nombre_estudiante"):
                v["nombre_estudiante"] = al.get("nombre_completo")
            if not v.get("codigo_estudiante"):
                v["codigo_estudiante"] = al.get("codigo_estudiante")
            if not v.get("carrera"):
                v["carrera"] = al.get("clave_carrera")

        # 4. Motivo
        mot_val = v.get("motivo")
        if isinstance(mot_val, dict):
            v["motivo_snapshot"] = mot_val
            v["motivo"] = v.get("motivo_str") or mot_val.get("descripcion_motivo") or mot_val.get("clave_motivo")
        elif not v.get("motivo_snapshot") and isinstance(mot_val, str):
            v["motivo_snapshot"] = {
                "clave_motivo": mot_val,
                "descripcion_motivo": mot_val,
                "articulo_rgepa": "RGEPA Art. 53"
            }
        elif v.get("motivo_snapshot") and isinstance(v["motivo_snapshot"], dict):
            if not v.get("motivo"):
                v["motivo"] = v["motivo_snapshot"].get("descripcion_motivo")

        # 4b. Normalizar estado a minúsculas para el API/Frontend
        est_map = {
            "PENDIENTE": "pendiente",
            "APROBADA": "aprobado",
            "APROBADO": "aprobado",
            "RECHAZADA": "rechazado",
            "RECHAZADO": "rechazado",
            "REQUIERE_CAMBIOS": "requiere_cambios",
            "CANCELADA": "rechazado",
        }
        est_raw = str(v.get("estado", "pendiente")).upper()
        if est_raw in est_map:
            v["estado"] = est_map[est_raw]

        # 5. Descripción de la falta
        desc = v.get("descripcion_falta") or v.get("descripcion") or ""
        v["descripcion_falta"] = desc
        v["descripcion"] = desc

        # 6. Ciclo y fecha solicitud
        if not v.get("fecha_solicitud"):
            v["fecha_solicitud"] = datetime.now(timezone.utc)
        if not v.get("ciclo_escolar"):
            v["ciclo_escolar"] = f"{datetime.now().year}{'A' if datetime.now().month <= 6 else 'B'}"

        return v
