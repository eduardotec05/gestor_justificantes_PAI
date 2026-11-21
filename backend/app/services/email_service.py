"""
Servicio de envío de correos electrónicos (SMTP).
Si no hay servidor SMTP configurado en .env, registra el contenido en consola
para permitir pruebas en desarrollo local.
"""

import asyncio
import logging
import smtplib
from email.message import EmailMessage
from email.utils import formatdate, make_msgid
from html import escape

from app.core.config import settings

logger = logging.getLogger(__name__)


def _send_smtp_sync(to_email: str, subject: str, body_text: str, body_html: str) -> None:
    sender = settings.smtp_from or settings.smtp_user
    # Extraer dominio para generar un Message-ID estándar RFC 2822
    domain = "cualtos.udg.mx"
    if "@" in sender:
        domain = sender.split("@")[-1].replace(">", "").strip()
    elif "@" in settings.smtp_user:
        domain = settings.smtp_user.split("@")[-1].strip()

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = sender
    msg["To"] = to_email
    msg["Date"] = formatdate(localtime=True)
    msg["Message-ID"] = make_msgid(domain=domain)
    msg["X-Mailer"] = "SIJAF-CUAltos-UdeG/2.0"
    msg.set_content(body_text)
    msg.add_alternative(body_html, subtype="html")

    if settings.smtp_port == 465:
        with smtplib.SMTP_SSL(settings.smtp_host, settings.smtp_port, timeout=15) as server:
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)
    else:
        with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as server:
            if settings.smtp_use_tls:
                server.starttls()
            server.login(settings.smtp_user, settings.smtp_password)
            server.send_message(msg)


async def _send_email(
    to_email: str,
    subject: str,
    body_text: str,
    body_html: str,
    dev_log_message: str | None = None,
) -> bool:
    """
    Envía un correo electrónico usando SMTP si está configurado.
    Retorna True si se envió por SMTP real, False si no hay SMTP configurado.
    """
    if settings.smtp_host and settings.smtp_user and settings.smtp_password:
        try:
            await asyncio.to_thread(_send_smtp_sync, to_email, subject, body_text, body_html)
            return True
        except Exception as exc:
            logger.error("Error al enviar correo SMTP a %s: %s", to_email, exc)
            raise

    msg = dev_log_message or f"Para {to_email} | Asunto: {subject}"
    logger.warning("[MODO DESARROLLO - SIN SMTP] %s", msg)
    print(f"\n[SIJAF DEV] {msg}\n")
    return False


async def send_verification_email(to_email: str, nombre: str, code: str) -> bool:
    """Envía el código de verificación de 6 dígitos al correo del usuario."""
    safe_nombre = escape(nombre)
    subject = "SIJAF — Código de verificación institucional"
    body_text = (
        f"Hola {nombre},\n\n"
        f"Tu código de verificación para crear tu cuenta en SIJAF es: {code}\n\n"
        "Este código expira en 15 minutos.\n"
        "Si no solicitaste este registro en SIJAF (CUAltos / UdeG), puedes ignorar este correo.\n"
    )
    body_html = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px 24px; background-color: #F4F6F8;">
      <div style="background-color: #FFFFFF; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #E2E8F0;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #CD5700; font-size: 24px; font-weight: 800; margin: 0; letter-spacing: -0.5px;">SIJAF</h1>
          <p style="color: #64748B; font-size: 13px; margin: 4px 0 0 0;">Centro Universitario de los Altos · Universidad de Guadalajara</p>
        </div>
        <h2 style="color: #1E293B; font-size: 18px; font-weight: 700; margin-top: 0;">Verificación de correo institucional</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">Hola <strong>{safe_nombre}</strong>,</p>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">Ingresa el siguiente código de 6 dígitos para validar tu cuenta institucional y completar tu registro:</p>
        <div style="background-color: #FFF7ED; border: 2px dashed #F1A46A; border-radius: 14px; padding: 20px; text-align: center; margin: 24px 0;">
          <span style="font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #CD5700; font-family: monospace;">{code}</span>
        </div>
        <p style="color: #64748B; font-size: 13px; line-height: 1.5; margin-bottom: 0;">
          ⏱️ Este código expira en <strong>15 minutos</strong>.<br/>
          Si no iniciaste este proceso de registro, puedes desestimar este mensaje de forma segura.
        </p>
      </div>
      <div style="text-align: center; margin-top: 20px; color: #94A3B8; font-size: 12px;">
        © Sistema Interno de Justificación Automatizado de Faltas · CUAltos UdeG
      </div>
    </div>
    """
    return await _send_email(
        to_email,
        subject,
        body_text,
        body_html,
        dev_log_message=f"Código de verificación para {to_email}: {code}",
    )


async def send_new_request_to_coordinator_email(
    *,
    to_email: str,
    nombre_coordinador: str,
    nombre_estudiante: str,
    codigo_estudiante: str,
    carrera: str,
    folio: str,
    motivo: str,
    fecha_inicio: str,
    fecha_fin: str,
) -> bool:
    """Notifica a un coordinador cuando un estudiante envía una nueva solicitud."""
    motivo_fmt = motivo.replace("_", " ").capitalize()
    subject = f"SIJAF — Nueva solicitud de justificante ({folio})"
    body_text = (
        f"Hola {nombre_coordinador},\n\n"
        f"Se ha registrado una nueva solicitud de justificante en SIJAF.\n\n"
        f"Folio: {folio}\n"
        f"Estudiante: {nombre_estudiante} ({codigo_estudiante})\n"
        f"Carrera: {carrera}\n"
        f"Motivo: {motivo_fmt}\n"
        f"Periodo: {fecha_inicio} al {fecha_fin}\n\n"
        "Ingresa a la plataforma de Coordinación para revisarla y dictaminarla.\n"
    )
    body_html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
      <h2 style="color: #881337; margin-top: 0;">Nueva solicitud de justificante</h2>
      <p>Hola <strong>{escape(nombre_coordinador)}</strong>,</p>
      <p>Un estudiante ha enviado una nueva solicitud que requiere tu revisión:</p>
      <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Folio:</strong> {escape(folio)}</p>
        <p style="margin: 4px 0;"><strong>Estudiante:</strong> {escape(nombre_estudiante)} ({escape(codigo_estudiante)})</p>
        <p style="margin: 4px 0;"><strong>Carrera:</strong> {escape(carrera)}</p>
        <p style="margin: 4px 0;"><strong>Motivo:</strong> {escape(motivo_fmt)}</p>
        <p style="margin: 4px 0;"><strong>Periodo de falta:</strong> {escape(fecha_inicio)} al {escape(fecha_fin)}</p>
      </div>
      <p style="color: #6b7280; font-size: 13px;">Ingresa a SIJAF para revisar la evidencia adjunta y emitir tu dictamen.</p>
    </div>
    """
    return await _send_email(
        to_email,
        subject,
        body_text,
        body_html,
        dev_log_message=f"Notificación de nueva solicitud {folio} para coordinador {to_email}",
    )


async def send_decision_to_student_email(
    *,
    to_email: str,
    nombre_estudiante: str,
    folio: str,
    estado: str,
    comentario: str | None = None,
) -> bool:
    """Notifica al estudiante cuando el coordinador toma una decisión sobre su solicitud."""
    estado_map = {
        "aprobado": ("Aprobada", "#065f46", "#ecfdf5", "#a7f3d0"),
        "rechazado": ("Rechazada", "#991b1b", "#fef2f2", "#fecaca"),
        "requiere_cambios": ("Requiere cambios", "#1e40af", "#eff6ff", "#bfdbfe"),
    }
    estado_label, text_color, bg_color, border_color = estado_map.get(
        estado, (estado.replace("_", " ").capitalize(), "#374151", "#f9fafb", "#e5e7eb")
    )

    subject = f"SIJAF — Tu solicitud {folio} fue {estado_label.lower()}"
    comentario_texto = f"\nObservaciones de coordinación:\n{comentario}\n" if comentario else ""
    body_text = (
        f"Hola {nombre_estudiante},\n\n"
        f"El coordinador ha revisado tu solicitud de justificante con folio {folio}.\n"
        f"Estado actual: {estado_label}\n"
        f"{comentario_texto}\n"
        "Ingresa a SIJAF para consultar los detalles completos.\n"
    )
    comentario_html = (
        f"""
        <div style="background: #f9fafb; border-left: 4px solid #881337; padding: 12px 16px; margin: 16px 0; border-radius: 6px;">
          <p style="margin: 0 0 4px 0; font-size: 12px; color: #6b7280; text-transform: uppercase; font-weight: bold;">Observaciones de coordinación</p>
          <p style="margin: 0; color: #1f2937;">{escape(comentario)}</p>
        </div>
        """
        if comentario
        else ""
    )
    body_html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
      <h2 style="color: #881337; margin-top: 0;">Actualización de tu solicitud</h2>
      <p>Hola <strong>{escape(nombre_estudiante)}</strong>,</p>
      <p>Tu solicitud con folio <strong>{escape(folio)}</strong> ha recibido una resolución:</p>
      <div style="background: {bg_color}; border: 1px solid {border_color}; border-radius: 10px; padding: 14px; text-align: center; margin: 16px 0;">
        <span style="font-size: 18px; font-weight: bold; color: {text_color};">{escape(estado_label)}</span>
      </div>
      {comentario_html}
      <p style="color: #6b7280; font-size: 13px;">Ingresa a SIJAF para ver los detalles{ ' o descargar tu constancia oficial' if estado == 'aprobado' else '' }.</p>
    </div>
    """
    return await _send_email(
        to_email,
        subject,
        body_text,
        body_html,
        dev_log_message=f"Notificación de dictamen ({estado_label}) de {folio} para {to_email}",
    )


async def send_password_reset_email(to_email: str, nombre: str, reset_url: str) -> bool:
    """Envía el correo con el enlace seguro para restablecer contraseña."""
    safe_nombre = escape(nombre)
    subject = "SIJAF — Recuperación de contraseña institucional"
    body_text = (
        f"Hola {nombre},\n\n"
        "Hemos recibido una solicitud para restablecer tu contraseña en el Sistema Interno de Justificación Automatizado de Faltas (SIJAF - CUAltos UdeG).\n\n"
        f"Haz clic en el siguiente enlace para crear una nueva contraseña:\n{reset_url}\n\n"
        "Este enlace es válido por 2 horas y solo puede utilizarse una vez.\n"
        "Si tú no solicitaste este cambio, puedes ignorar este correo; tu cuenta permanecerá segura.\n"
    )
    body_html = f"""
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 540px; margin: 0 auto; padding: 32px 24px; background-color: #F4F6F8;">
      <div style="background-color: #FFFFFF; border-radius: 16px; padding: 32px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05); border: 1px solid #E2E8F0;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #CD5700; font-size: 24px; font-weight: 800; margin: 0; letter-spacing: -0.5px;">SIJAF</h1>
          <p style="color: #64748B; font-size: 13px; margin: 4px 0 0 0;">Centro Universitario de los Altos · Universidad de Guadalajara</p>
        </div>
        <h2 style="color: #1E293B; font-size: 18px; font-weight: 700; margin-top: 0;">Recuperación de contraseña</h2>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">Hola <strong>{safe_nombre}</strong>,</p>
        <p style="color: #334155; font-size: 14px; line-height: 1.6;">Hemos recibido una solicitud para restablecer la contraseña de tu cuenta institucional en SIJAF. Haz clic en el siguiente botón para continuar:</p>
        <div style="text-align: center; margin: 28px 0;">
          <a href="{reset_url}" style="background-color: #CD5700; color: #FFFFFF; padding: 14px 28px; border-radius: 12px; text-decoration: none; font-weight: bold; font-size: 14px; display: inline-block; box-shadow: 0 4px 6px -1px rgba(205, 87, 0, 0.2);">
            Restablecer mi contraseña
          </a>
        </div>
        <p style="color: #64748B; font-size: 12px; line-height: 1.5;">O copia y pega el siguiente enlace seguro en tu navegador:<br><a href="{reset_url}" style="color: #CD5700; word-break: break-all; font-weight: 600;">{reset_url}</a></p>
        <hr style="border: none; border-top: 1px solid #E2E8F0; margin: 24px 0;" />
        <p style="color: #94A3B8; font-size: 12px; margin-bottom: 0;">⏱️ Este enlace expira en <strong>2 horas</strong> y solo puede utilizarse una vez. Si no solicitaste este cambio, puedes desestimar este mensaje de forma segura.</p>
      </div>
      <div style="text-align: center; margin-top: 20px; color: #94A3B8; font-size: 12px;">
        © Sistema Interno de Justificación Automatizado de Faltas · CUAltos UdeG
      </div>
    </div>
    """
    return await _send_email(
        to_email,
        subject,
        body_text,
        body_html,
        dev_log_message=f"Enlace de recuperación para {to_email}: {reset_url}",
    )

