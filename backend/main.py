"""
Gestor de Justificantes PAI – Backend
Punto de entrada de la aplicación FastAPI.
"""

from collections import defaultdict
import os
import time
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.middleware.base import BaseHTTPMiddleware

from app.core.config import settings
from app.core.database import connect_db, close_db, get_db
from app.api.v1.router import api_router

is_production = settings.app_env.lower() == "production"

# ─── Instancia principal ──────────────────────────────────────────────────────

app = FastAPI(
    title="Gestor de Justificantes PAI",
    description="API para la gestión de justificantes académicos.",
    version="1.0.0",
    docs_url=None if is_production else "/api/docs",
    redoc_url=None if is_production else "/api/redoc",
    openapi_url=None if is_production else "/api/openapi.json",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "X-Requested-With"],
)


# ─── Seguridad & Rate Limiting Middleware ─────────────────────────────────────

class SecurityAndRateLimitMiddleware(BaseHTTPMiddleware):
    """
    Middleware de cabeceras de seguridad HTTP (OWASP) y Rate Limiting por IP
    para proteger endpoints críticos de fuerza bruta y DoS.
    """

    def __init__(self, app):
        super().__init__(app)
        self._login_hits: dict[str, list[float]] = defaultdict(list)
        self._api_hits: dict[str, list[float]] = defaultdict(list)

    def _get_client_ip(self, request: Request) -> str:
        forwarded = request.headers.get("x-forwarded-for")
        if forwarded:
            return forwarded.split(",")[0].strip()
        real_ip = request.headers.get("x-real-ip")
        if real_ip:
            return real_ip.strip()
        return request.client.host if request.client else "unknown"

    async def dispatch(self, request: Request, call_next):
        if settings.rate_limit_enabled and request.url.path.startswith("/api/"):
            now = time.monotonic()
            window = 60.0
            client_ip = self._get_client_ip(request)
            path = request.url.path

            if path in ("/api/v1/auth/login", "/api/v1/auth/login/form", "/api/v1/auth/forgot-password"):
                hits = [t for t in self._login_hits[client_ip] if now - t < window]
                if len(hits) >= settings.rate_limit_login_per_minute:
                    return JSONResponse(
                        status_code=429,
                        content={"detail": "Demasiados intentos de autenticación. Por favor espera 1 minuto."},
                        headers={"Retry-After": "60"},
                    )
                hits.append(now)
                self._login_hits[client_ip] = hits
            else:
                hits = [t for t in self._api_hits[client_ip] if now - t < window]
                if len(hits) >= settings.rate_limit_api_per_minute:
                    return JSONResponse(
                        status_code=429,
                        content={"detail": "Límite de peticiones excedido. Intenta de nuevo en unos segundos."},
                        headers={"Retry-After": "15"},
                    )
                hits.append(now)
                self._api_hits[client_ip] = hits

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "SAMEORIGIN"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        if is_production:
            response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        return response


app.add_middleware(SecurityAndRateLimitMiddleware)

# ─── Eventos de ciclo de vida ─────────────────────────────────────────────────

@app.on_event("startup")
async def startup():
    if is_production and settings.secret_key in ("CAMBIA_ESTA_CLAVE", "CAMBIA_ESTA_CLAVE_POR_UNA_SEGURA", ""):
        raise RuntimeError("ERROR CRÍTICO DE SEGURIDAD: Debes configurar una SECRET_KEY segura en producción.")
    await connect_db()


@app.on_event("shutdown")
async def shutdown():
    await close_db()


# ─── Rutas ────────────────────────────────────────────────────────────────────

# Crear directorios si no existen
os.makedirs("uploads/evidencias", exist_ok=True)
os.makedirs("uploads/avatars", exist_ok=True)
os.makedirs("uploads/justificantes", exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.include_router(api_router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "Gestor Justificantes PAI API v1.0.0"}


@app.get("/api/v1/health", tags=["Health"])
async def health_check():
    """Healthcheck profundo para Docker y monitoreo de producción."""
    db = get_db()
    await db.command("ping")
    return {"status": "healthy", "env": settings.app_env, "service": "sijaf-backend"}
