"""
Servicio de envío de correos electrónicos (SMTP).
Si no hay servidor SMTP configurado en .env, registra el código en consola
para permitir pruebas en desarrollo local.
"""

import asyncio
import logging
import smtplib
from email.message import EmailMessage

from app.core.config import settings

logger = logging.getLogger(__name__)


def _send_smtp_sync(to_email: str, subject: str, body_text: str, body_html: str) -> None:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings.smtp_from or settings.smtp_user
    msg["To"] = to_email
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


async def send_verification_email(to_email: str, nombre: str, code: str) -> bool:
    """
    Envía el código de verificación de 6 dígitos al correo del usuario.
    Retorna True si se envió por SMTP real, False si no hay SMTP configurado.
    """
    subject = "SIJAF — Código de verificación de cuenta"
    body_text = (
        f"Hola {nombre},\n\n"
        f"Tu código de verificación para crear tu cuenta en SIJAF es: {code}\n\n"
        "Este código expira en 15 minutos.\n"
        "Si no solicitaste este registro, puedes ignorar este correo.\n"
    )
    body_html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; border: 1px solid #eee; border-radius: 12px;">
      <h2 style="color: #881337; margin-top: 0;">Verificación de cuenta SIJAF</h2>
      <p>Hola <strong>{nombre}</strong>,</p>
      <p>Ingresa el siguiente código de 6 dígitos para completar tu registro:</p>
      <div style="background: #fff1f2; border: 1px solid #fecdd3; border-radius: 10px; padding: 16px; text-align: center; margin: 20px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #881337;">{code}</span>
      </div>
      <p style="color: #6b7280; font-size: 13px;">Este código expira en 15 minutos. Si no solicitaste este registro, ignora este mensaje.</p>
    </div>
    """

    if settings.smtp_host and settings.smtp_user and settings.smtp_password:
        try:
            await asyncio.to_thread(_send_smtp_sync, to_email, subject, body_text, body_html)
            return True
        except Exception as exc:
            logger.error("Error al enviar correo SMTP a %s: %s", to_email, exc)
            raise

    logger.warning(
        "[MODO DESARROLLO - SIN SMTP] Código de verificación para %s: %s",
        to_email,
        code,
    )
    print(f"\n[SIJAF DEV] Código de verificación para {to_email}: {code}\n")
    return False
