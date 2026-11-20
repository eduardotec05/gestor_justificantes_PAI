"""
Script para poblar la base de datos con 4,000 usuarios (matrícula de CUAltos)
y 1,500 solicitudes distribuidas en las 14 carreras para pruebas reales de
escalabilidad y rendimiento.
"""

import asyncio
from datetime import datetime, timezone, timedelta
import random
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings
from app.services.auth_service import hash_password

CARRERAS = [
    "Licenciatura en Abogado",
    "Licenciatura en Administración",
    "Licenciatura en Cirujano Dentista",
    "Licenciatura en Contaduría Pública",
    "Licenciatura en Enfermería",
    "Licenciatura en Medicina Veterinaria y Zootecnia",
    "Licenciatura en Médico Cirujano y Partero",
    "Licenciatura en Negocios Internacionales",
    "Licenciatura en Nutrición",
    "Licenciatura en Psicología",
    "Licenciatura en Químico Farmacéutico Biólogo",
    "Ingeniería Agroindustrial",
    "Ingeniería en Computación",
    "Ingeniería en Sistemas Pecuarios",
]

MOTIVOS = ["enfermedad", "comision_academica", "fuerza_mayor"]
ESTADOS = ["PENDIENTE", "APROBADA", "RECHAZADA", "REQUIERE_CAMBIOS"]


async def seed_scale():
    client = AsyncIOMotorClient(settings.mongo_uri)
    db = client[settings.mongo_db_name]
    now = datetime.now(timezone.utc)

    existing_count = await db.usuarios.count_documents({})
    target_users = 4000
    if existing_count >= target_users:
        print(f"ℹ️ Ya existen {existing_count} usuarios en la base de datos.")
        client.close()
        return

    to_insert = target_users - existing_count
    print(f"🚀 Generando {to_insert} usuarios simulados (Matrícula 4,000 alumnos CUAltos)...")
    shared_hash = hash_password("Estudiante2026!")

    batch_users = []
    for i in range(to_insert):
        code = str(230000000 + i)
        carrera = CARRERAS[i % len(CARRERAS)]
        email = f"alumno.{code}@alumnos.udg.mx"
        batch_users.append({
            "correo_institucional": email,
            "contrasena_hash": shared_hash,
            "rol": "ALUMNO",
            "activo": True,
            "fecha_registro": now,
            "ultimo_login": now,
            "codigo_estudiante": code,
            "nombre": f"Alumno {i + 1}",
            "apellidos": "CUAltos UdeG",
            "email": email,
            "password": shared_hash,
            "carrera": carrera,
            "zona_horaria": "America/Mexico_City",
            "creado_en": now,
            "perfil_alumno": {
                "codigo_estudiante": code,
                "nombre_completo": f"Alumno {i + 1} CUAltos UdeG",
                "clave_carrera": carrera,
                "nombre_carrera": carrera,
                "ciclo_ingreso": "2026B",
                "total_dias_justificados_acumulados": 0,
            },
        })

    result_users = await db.usuarios.insert_many(batch_users, ordered=False)
    inserted_ids = result_users.inserted_ids
    print(f"✅ Insertados {len(inserted_ids)} usuarios. Total actual: {await db.usuarios.count_documents({})}")

    # Generar 1,500 solicitudes distribuidas para medir desempeño real de consultas e índices
    print("📄 Generando 1,500 solicitudes históricas distribuidas en las 14 carreras...")
    batch_solicitudes = []
    for idx in range(min(1500, len(batch_users))):
        u = batch_users[idx]
        uid = inserted_ids[idx]
        folio = f"JUS-2026-S{10000 + idx}"
        motivo = MOTIVOS[idx % len(MOTIVOS)]
        estado = ESTADOS[idx % len(ESTADOS)]
        f_ini = now - timedelta(days=(idx % 30) + 1)
        f_fin = f_ini + timedelta(days=1)
        batch_solicitudes.append({
            "folio_solicitud": folio,
            "folio": folio,
            "estudiante_id": uid,
            "nombre_estudiante": f"{u['nombre']} {u['apellidos']}",
            "codigo_estudiante": u["codigo_estudiante"],
            "carrera": u["carrera"],
            "alumno": {
                "id_usuario": uid,
                "codigo_estudiante": u["codigo_estudiante"],
                "nombre_completo": f"{u['nombre']} {u['apellidos']}",
                "correo_institucional": u["email"],
                "clave_carrera": u["carrera"],
            },
            "motivo": {
                "clave_motivo": motivo.upper(),
                "descripcion_motivo": motivo,
                "articulo_rgepa": "RGEPA Art. 53",
            },
            "motivo_str": motivo,
            "ciclo_escolar": "2026B",
            "fecha_solicitud": f_ini,
            "periodo_falta": {
                "fecha_inicio": f_ini,
                "fecha_fin": f_fin,
                "total_dias_falta": 2,
            },
            "fecha_inicio": f_ini,
            "fecha_fin": f_fin,
            "descripcion_falta": "Solicitud generada para prueba de carga de 4000 usuarios.",
            "descripcion": "Solicitud generada para prueba de carga de 4000 usuarios.",
            "estado": estado,
            "dias_habiles_transcurridos": 1,
            "evidencias": [],
            "historial_estados": [
                {
                    "estado": estado.lower(),
                    "accion": "creación",
                    "comentario": "Registro de prueba de carga",
                    "fecha": f_ini,
                }
            ],
            "archivo_generado": None,
        })

    await db.solicitudes.insert_many(batch_solicitudes, ordered=False)
    print(f"✅ Total solicitudes en BD: {await db.solicitudes.count_documents({})}")
    client.close()


if __name__ == "__main__":
    asyncio.run(seed_scale())
