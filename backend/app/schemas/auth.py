"""
Schemas Pydantic para los endpoints de autenticación.
Separados del modelo interno para controlar exactamente qué
datos entran y salen de la API.
"""

from datetime import datetime
from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field, field_validator
import re


# ──────────────────────────────────────────────────────────────────────────────
# REQUEST SCHEMAS
# ──────────────────────────────────────────────────────────────────────────────

class LoginRequest(BaseModel):
    """Credenciales para iniciar sesión."""

    identificador: str = Field(..., examples=["alumno@universidad.edu.mx", "220877073"])
    password: str = Field(..., min_length=6, examples=["MiPassword123"])


class RegisterRequest(BaseModel):
    """Datos para registrar un nuevo usuario."""

    codigo_estudiante: str = Field(
        ...,
        min_length=3,
        max_length=20,
        examples=["A12345678"],
        description="Código institucional único del alumno.",
    )
    nombre: str = Field(..., min_length=2, max_length=80, examples=["Juan"])
    apellidos: Optional[str] = Field(default=None, max_length=100, examples=["García López"])
    email: EmailStr = Field(..., examples=["juan@universidad.edu.mx"])
    password: str = Field(
        ...,
        min_length=8,
        max_length=64,
        examples=["MiPassword123!"],
        description="Mínimo 8 caracteres.",
    )
    rol: Literal["estudiante", "ALUMNO"] = Field(
        default="estudiante",
        description="El registro público está restringido exclusivamente a estudiantes. Los coordinadores y administradores se crean internamente.",
    )
    carrera: Optional[str] = Field(default=None, max_length=100, examples=["Ingeniería en Sistemas"])
    zona_horaria: Optional[str] = Field(default=None, examples=["America/Mexico_City"])

    @field_validator("email")
    @classmethod
    def validate_institutional_email(cls, v: EmailStr) -> EmailStr:
        email_str = str(v).strip().lower()
        domain = email_str.split("@")[-1] if "@" in email_str else ""
        allowed_domains = {"alumnos.udg.mx", "cualtos.udg.mx", "academicos.udg.mx", "udg.mx"}
        if domain not in allowed_domains and not domain.endswith(".udg.mx"):
            raise ValueError(
                "El correo debe ser institucional UdeG (ej. usuario@alumnos.udg.mx o @cualtos.udg.mx)."
            )
        return v

    @field_validator("password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not re.search(r"[A-Z]", v):
            raise ValueError("La contraseña debe tener al menos una letra mayúscula.")
        if not re.search(r"[0-9]", v):
            raise ValueError("La contraseña debe tener al menos un número.")
        return v


class RefreshTokenRequest(BaseModel):
    """Solicitud de renovación de access token."""

    refresh_token: str


class VerifyRegistrationRequest(BaseModel):
    """Verificación de código enviado al correo durante el registro."""

    email: EmailStr
    codigo: str = Field(..., min_length=6, max_length=6, pattern=r"^\d{6}$")


class ResendVerificationRequest(BaseModel):
    """Solicitud para reenviar el código de verificación de registro."""

    email: EmailStr


class ForgotPasswordRequest(BaseModel):
    """Solicita el envío de un token de recuperación de contraseña (correo o código)."""

    email: str = Field(..., min_length=3, max_length=120, examples=["alumno@alumnos.udg.mx", "220877073"])


class ResetPasswordRequest(BaseModel):
    """Usa el token de recuperación para cambiar la contraseña."""

    token: str
    nueva_password: str = Field(..., min_length=8, max_length=64)

    @field_validator("nueva_password")
    @classmethod
    def password_strength(cls, v: str) -> str:
        if not re.search(r"[A-Z]", v):
            raise ValueError("La contraseña debe tener al menos una letra mayúscula.")
        if not re.search(r"[0-9]", v):
            raise ValueError("La contraseña debe tener al menos un número.")
        return v


# ──────────────────────────────────────────────────────────────────────────────
# RESPONSE SCHEMAS
# ──────────────────────────────────────────────────────────────────────────────

class UsuarioPublico(BaseModel):
    """Datos del usuario que se exponen al cliente (sin contraseña)."""

    id: str
    codigo_estudiante: str
    nombre: str
    apellidos: Optional[str] = None
    email: EmailStr
    rol: Literal["estudiante", "coordinador", "admin"]
    carrera: Optional[str] = None
    zona_horaria: Optional[str] = None
    activo: bool
    creado_en: Optional[datetime] = None
    foto_perfil: Optional[str] = None  # URL completa que el frontend puede usar directamente


class TokenResponse(BaseModel):
    """Respuesta con los tokens JWT tras un login o registro exitoso."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    usuario: UsuarioPublico


class RegisterPendingResponse(BaseModel):
    """Respuesta al iniciar registro cuando se requiere verificación por correo."""

    message: str
    email: EmailStr
    requires_verification: bool = True
    dev_code: Optional[str] = None


class MessageResponse(BaseModel):
    """Respuesta genérica con un mensaje informativo."""

    message: str
