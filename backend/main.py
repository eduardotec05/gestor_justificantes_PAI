"""
Gestor de Justificantes PAI – Backend
Punto de entrada de la aplicación FastAPI.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os

from app.core.config import settings
from app.core.database import connect_db, close_db
from app.api.v1.router import api_router

# ─── Instancia principal ──────────────────────────────────────────────────────

app = FastAPI(
    title="Gestor de Justificantes PAI",
    description="API para la gestión de justificantes académicos.",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_origin_regex=".*",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from starlette.middleware.base import BaseHTTPMiddleware

class LogOriginMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        print("====== INCOMING ORIGIN ======", request.headers.get("origin"))
        return await call_next(request)

app.add_middleware(LogOriginMiddleware)

# ─── Eventos de ciclo de vida ─────────────────────────────────────────────────

@app.on_event("startup")
async def startup():
    await connect_db()


@app.on_event("shutdown")
async def shutdown():
    await close_db()


# ─── Rutas ────────────────────────────────────────────────────────────────────

# Crear directorios si no existen
os.makedirs("uploads/evidencias", exist_ok=True)
os.makedirs("uploads/avatars", exist_ok=True)

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.include_router(api_router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "Gestor Justificantes PAI API v1.0.0"}
