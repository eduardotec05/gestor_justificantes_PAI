"""
Router principal de la versión 1 de la API.
Agrega todos los sub-routers de endpoints.
"""

from fastapi import APIRouter
from app.api.v1.endpoints import auth, solicitudes

api_router = APIRouter()
api_router.include_router(auth.router)
api_router.include_router(solicitudes.router)
