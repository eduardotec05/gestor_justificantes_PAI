"""
Sistema de Justificantes - CU Los Altos
Endpoint FastAPI para generar PDFs de justificantes de inasistencia.
"""

from fastapi import FastAPI
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Optional
from datetime import date
import io

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import cm
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
)
from reportlab.graphics.barcode import qr
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.colors import HexColor


# ─────────────────────────────────────────────
# Modelos de datos
# ─────────────────────────────────────────────

class JustificanteRequest(BaseModel):
    # Identificador del documento
    folio: str                         # ej. "CUA/SA/COM/114-2/2026"

    # Datos del alumno (vendrían de tu BD)
    nombre_alumno: str                 # ej. "Luis Alfonso Prez López"
    codigo_alumno: str                 # ej. "223992973"
    carrera: str                       # ej. "Ingeniería en Computación"

    # Datos de la solicitud
    fechas_inasistencia: List[str]     # ej. ["3 de marzo", "4 de marzo"]
    motivo: str                        # ej. "crisis de ansiedad"
    año: int = date.today().year

    # Firma
    nombre_coordinador: str = "Mtro. Miguel Ángel Sanabria Valdez"
    ciudad: str = "Tepatitlán de Morelos, Jalisco"
    fecha_emision: str = None          # ej. "11 de marzo del 2026"
    qr_url: Optional[str] = None       # URL pública para verificar autenticidad


# ─────────────────────────────────────────────
# Generador de PDF
# ─────────────────────────────────────────────

def build_justificante_pdf(data: JustificanteRequest) -> bytes:
    buffer = io.BytesIO()

    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=2.5 * cm,
        rightMargin=2.5 * cm,
        topMargin=1.5 * cm,
        bottomMargin=2 * cm,
    )

    WIDTH, HEIGHT = letter
    GRIS_OSCURO = HexColor("#333333")
    AZUL_UDG = HexColor("#003087")      # azul institucional UDG

    # ── Estilos ──────────────────────────────
    estilo_header_inst = ParagraphStyle(
        "HeaderInst",
        fontName="Helvetica-Bold",
        fontSize=11,
        textColor=AZUL_UDG,
        leading=14,
    )
    estilo_header_sub = ParagraphStyle(
        "HeaderSub",
        fontName="Helvetica",
        fontSize=9,
        textColor=GRIS_OSCURO,
        leading=12,
    )
    estilo_folio = ParagraphStyle(
        "Folio",
        fontName="Helvetica",
        fontSize=10,
        alignment=TA_RIGHT,
        textColor=GRIS_OSCURO,
    )
    estilo_titulo = ParagraphStyle(
        "Titulo",
        fontName="Helvetica-Bold",
        fontSize=10,
        textColor=GRIS_OSCURO,
    )
    estilo_cuerpo = ParagraphStyle(
        "Cuerpo",
        fontName="Helvetica",
        fontSize=10,
        leading=16,
        alignment=TA_JUSTIFY,
        textColor=GRIS_OSCURO,
    )
    estilo_centro = ParagraphStyle(
        "Centro",
        fontName="Helvetica",
        fontSize=10,
        alignment=TA_CENTER,
        leading=15,
        textColor=GRIS_OSCURO,
    )
    estilo_centro_bold = ParagraphStyle(
        "CentroBold",
        fontName="Helvetica-BoldOblique",
        fontSize=10,
        alignment=TA_CENTER,
        leading=15,
        textColor=GRIS_OSCURO,
    )
    estilo_firma = ParagraphStyle(
        "Firma",
        fontName="Helvetica-Bold",
        fontSize=10,
        alignment=TA_CENTER,
        leading=14,
        textColor=GRIS_OSCURO,
    )
    estilo_pie = ParagraphStyle(
        "Pie",
        fontName="Helvetica",
        fontSize=8,
        alignment=TA_CENTER,
        textColor=HexColor("#666666"),
    )

    # ── Construcción del contenido ────────────
    story = []

    # — Encabezado: tabla con nombre institución | logo 100 años —
    encabezado_izq = [
        Paragraph("CENTRO UNIVERSITARIO DE LOS ALTOS", estilo_header_inst),
        Paragraph("SECRETARÍA ACADÉMICA", estilo_header_sub),
        Paragraph(f"Coordinación de {data.carrera}", estilo_header_sub),
    ]

    # Simulamos el "100 años" con texto estilizado (en prod. aquí iría una imagen)
    estilo_100 = ParagraphStyle("100", fontName="Helvetica-Bold", fontSize=28,
                                 alignment=TA_CENTER, textColor=AZUL_UDG)
    estilo_100sub = ParagraphStyle("100sub", fontName="Helvetica", fontSize=7,
                                    alignment=TA_CENTER, textColor=GRIS_OSCURO)

    encabezado_der = [
        Paragraph("<b>100</b>", estilo_100),
        Paragraph("años<br/>de pensar y trabajar", estilo_100sub),
    ]

    tabla_header = Table(
        [[encabezado_izq, encabezado_der]],
        colWidths=[13 * cm, 3.5 * cm],
    )
    tabla_header.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN",  (1, 0), (1, 0),  "CENTER"),
        ("LEFTPADDING",  (0, 0), (0, 0), 0),
        ("RIGHTPADDING", (1, 0), (1, 0), 0),
    ]))
    story.append(tabla_header)
    story.append(HRFlowable(width="100%", thickness=1, color=AZUL_UDG, spaceAfter=6))
    story.append(Spacer(1, 0.4 * cm))

    # — Folio —
    story.append(Paragraph(data.folio, estilo_folio))
    story.append(Spacer(1, 0.8 * cm))

    # — Destinatario —
    story.append(Paragraph("A quien corresponda:", estilo_titulo))
    story.append(Spacer(1, 0.4 * cm))

    # — Párrafo 1: motivo de la carta —
    fechas_str = " y ".join(data.fechas_inasistencia)
    p1 = (
        f"Por medio de la presente, extiendo un cordial saludo y solicito atentamente "
        f"la justificación de las inasistencias de los días <b>{fechas_str} del presente</b>, "
        f"al alumno <b>{data.nombre_alumno}</b> con código <b>{data.codigo_alumno}</b> "
        f"quien asistió a <b>{data.motivo}</b>."
    )
    story.append(Paragraph(p1, estilo_cuerpo))
    story.append(Spacer(1, 0.5 * cm))

    # — Párrafo 2: fundamento legal —
    p2 = (
        "Esta solicitud se realiza conforme a lo estipulado en el "
        "<b>Capítulo XI, Artículo 53, inciso II</b> del Reglamento General de Evaluación "
        "y Promoción de Alumnos de la Universidad de Guadalajara. "
        "De acuerdo con el <b>Artículo 54</b>, los estudiantes tienen un plazo de cinco días "
        "hábiles para presentar esta justificación, y una vez aceptada, los profesores de sus "
        "materias deben ser informados para proceder con la reprogramación de evaluaciones y "
        "la entrega de trabajos en fechas que se acuerden."
    )
    story.append(Paragraph(p2, estilo_cuerpo))
    story.append(Spacer(1, 0.5 * cm))

    # — Párrafo 3: cierre —
    p3 = (
        "Agradezco de antemano su comprensión y apoyo en esta situación, y quedo a sus "
        "órdenes para cualquier duda o aclaración al respecto."
    )
    story.append(Paragraph(p3, estilo_cuerpo))
    story.append(Spacer(1, 0.9 * cm))

    # — Bloque de firma —
    fecha_emision = data.fecha_emision or f"______ de __________ del {data.año}"

    story.append(Paragraph("Atentamente", estilo_centro))
    story.append(Paragraph('"Piensa y Trabaja"', estilo_centro_bold))
    story.append(Paragraph(
        '"40 años de la Feria Internacional del Libro en Guadalajara"',
        estilo_centro_bold
    ))
    story.append(Paragraph(
        f"{data.ciudad} a {fecha_emision}",
        estilo_centro
    ))
    story.append(Spacer(1, 1.2 * cm))

    # Línea de firma
    linea_firma = Table(
        [[""]],
        colWidths=[8 * cm],
    )
    linea_firma.setStyle(TableStyle([
        ("LINEABOVE", (0, 0), (0, 0), 1, GRIS_OSCURO),
        ("ALIGN", (0, 0), (0, 0), "CENTER"),
    ]))

    tabla_firma = Table(
        [[linea_firma]],
        colWidths=[16.5 * cm],
    )
    tabla_firma.setStyle(TableStyle([
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
    ]))
    story.append(tabla_firma)
    story.append(Spacer(1, 0.2 * cm))

    story.append(Paragraph(data.nombre_coordinador, estilo_firma))
    story.append(Paragraph("Coordinador de carrera", estilo_centro))
    story.append(Spacer(1, 0.4 * cm))

    # — Código QR de verificación de autenticidad —
    if data.qr_url:
        qr_widget = qr.QrCodeWidget(data.qr_url)
        bounds = qr_widget.getBounds()
        qr_size = 2.2 * cm
        w = bounds[2] - bounds[0]
        h = bounds[3] - bounds[1]
        qr_drawing = Drawing(qr_size, qr_size, transform=[qr_size / w, 0, 0, qr_size / h, 0, 0])
        qr_drawing.add(qr_widget)

        estilo_qr_titulo = ParagraphStyle(
            "QRTitulo",
            fontName="Helvetica-Bold",
            fontSize=8,
            textColor=AZUL_UDG,
            leading=11,
        )
        estilo_qr_texto = ParagraphStyle(
            "QRTexto",
            fontName="Helvetica",
            fontSize=7.5,
            textColor=HexColor("#555555"),
            leading=10,
        )
        qr_info = [
            Paragraph("VERIFICACIÓN DE AUTENTICIDAD", estilo_qr_titulo),
            Paragraph(
                f"Escanea este código QR para comprobar la validez oficial de este justificante (Folio: <b>{data.folio}</b>).",
                estilo_qr_texto,
            ),
            Paragraph(data.qr_url, estilo_qr_texto),
        ]
        tabla_qr = Table(
            [[qr_drawing, qr_info]],
            colWidths=[2.6 * cm, 13.9 * cm],
        )
        tabla_qr.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 4),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ("BOX", (0, 0), (-1, -1), 0.5, HexColor("#d1d5db")),
            ("BACKGROUND", (0, 0), (-1, -1), HexColor("#f9fafb")),
        ]))
        story.append(tabla_qr)
        story.append(Spacer(1, 0.3 * cm))

    # — Pie de página —
    story.append(Spacer(1, 0.3 * cm))
    story.append(HRFlowable(width="100%", thickness=0.5, color=HexColor("#aaaaaa")))
    story.append(Spacer(1, 0.2 * cm))

    tabla_pie = Table(
        [["www.cualtos.udg.mx",
          "Av. Rafael Casillas Aceves No. 1200, C.P. 47620,\n"
          "Tepatitlán de Morelos, Jalisco, México. Tel. 378 782 80 33"]],
        colWidths=[6 * cm, 10.5 * cm],
    )
    tabla_pie.setStyle(TableStyle([
        ("FONTNAME",  (0, 0), (-1, -1), "Helvetica"),
        ("FONTSIZE",  (0, 0), (-1, -1), 8),
        ("TEXTCOLOR", (0, 0), (-1, -1), HexColor("#666666")),
        ("VALIGN",    (0, 0), (-1, -1), "MIDDLE"),
        ("ALIGN",     (0, 0), (0, 0),   "LEFT"),
        ("ALIGN",     (1, 0), (1, 0),   "RIGHT"),
    ]))
    story.append(tabla_pie)

    # ── Render ───────────────────────────────
    doc.build(story)
    buffer.seek(0)
    return buffer.read()


# ─────────────────────────────────────────────
# App FastAPI
# ─────────────────────────────────────────────

app = FastAPI(
    title="Sistema de Justificantes - CU Los Altos",
    description="Genera PDFs de justificantes de inasistencia para alumnos.",
    version="1.0.0",
)


@app.post(
    "/justificantes/generar",
    summary="Genera el PDF del justificante",
    response_description="Archivo PDF listo para descargar",
)
def generar_justificante(data: JustificanteRequest):
    """
    Recibe los datos del alumno y la solicitud aprobada,
    y retorna un PDF con el formato oficial del CU Los Altos.

    **Flujo esperado:**
    1. El alumno envía su solicitud al sistema.
    2. El coordinador la revisa y la aprueba.
    3. El sistema llama a este endpoint con los datos ya validados.
    4. Se retorna el PDF para descarga o envío por correo.
    """
    pdf_bytes = build_justificante_pdf(data)

    filename = f"justificante_{data.codigo_alumno}_{data.folio.replace('/', '-')}.pdf"

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@app.get("/health")
def health():
    return {"status": "ok"}