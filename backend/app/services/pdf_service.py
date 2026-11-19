from datetime import datetime
import os
from typing import List
from urllib.parse import quote
from app.core.config import settings
from app.services.plantilla_justificante import build_justificante_pdf, JustificanteRequest

def generar_pdf_justificante(
    folio: str,
    nombre_estudiante: str,
    codigo_estudiante: str,
    carrera: str,
    motivo: str,
    fecha_inicio: datetime,
    fecha_fin: datetime,
    nombre_coordinador: str,
    output_path: str
):
    # Formatear fechas
    meses = ["", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]
    
    def format_date(d: datetime) -> str:
        return f"{d.day} de {meses[d.month]}"
        
    fechas = []
    if fecha_inicio.date() == fecha_fin.date():
        fechas.append(format_date(fecha_inicio))
    else:
        fechas.append(format_date(fecha_inicio))
        fechas.append(format_date(fecha_fin))

    fecha_emision = f"{datetime.now().day} de {meses[datetime.now().month]} de {datetime.now().year}"
    qr_url = f"{settings.frontend_url.rstrip('/')}/verificar/{quote(folio, safe='')}"

    motivo_map = {
        "enfermedad": "enfermedad",
        "comision_academica": "comisión académica",
        "fuerza_mayor": "fuerza mayor",
    }
    motivo_legible = motivo_map.get(motivo.lower(), motivo.replace("_", " "))

    req = JustificanteRequest(
        folio=folio,
        nombre_alumno=nombre_estudiante,
        codigo_alumno=codigo_estudiante,
        carrera=carrera,
        fechas_inasistencia=fechas,
        motivo=motivo_legible,
        año=datetime.now().year,
        nombre_coordinador=nombre_coordinador,
        ciudad="Tepatitlán de Morelos, Jalisco",
        fecha_emision=fecha_emision,
        qr_url=qr_url,
    )

    pdf_bytes = build_justificante_pdf(req)

    dirname = os.path.dirname(output_path)
    if dirname:
        os.makedirs(dirname, exist_ok=True)
        
    with open(output_path, "wb") as f:
        f.write(pdf_bytes)

    return output_path
