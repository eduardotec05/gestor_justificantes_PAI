import asyncio, os
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from app.core.config import settings

MONGO_URI = settings.mongo_uri
DB_NAME = settings.mongo_db_name

def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')

async def seed():
    kwargs = {"tlsCAFile": "/etc/ssl/cert.pem"} if MONGO_URI.startswith("mongodb+srv://") and os.path.exists("/etc/ssl/cert.pem") else {}
    client = AsyncIOMotorClient(MONGO_URI, **kwargs)
    db = client[DB_NAME]
    col = db["usuarios"]
    now = datetime.now(timezone.utc)

    carrera_doc = await db["carreras"].find_one({"nombre_carrera": "Ingeniería en Computación"})
    id_carrera = carrera_doc["_id"] if carrera_doc else None
    clave_carrera = carrera_doc["clave_carrera"] if carrera_doc else "INCO"

    est_hash = hash_password("estudiante123")
    coord_hash = hash_password("coordinador123")

    usuarios_demo = [
        {
            "correo_institucional": "estudiante@demo.com",
            "contrasena_hash": est_hash,
            "rol": "ALUMNO",
            "activo": True,
            "fecha_registro": now,
            "ultimo_login": now,
            "perfil_alumno": {
                "codigo_estudiante": "220877073",
                "nombre_completo": "Estudiante Demo",
                "clave_carrera": clave_carrera,
                "nombre_carrera": "Ingeniería en Computación",
                "ciclo_ingreso": "2026B",
                "total_dias_justificados_acumulados": 0,
                **({"id_carrera": id_carrera} if id_carrera else {}),
            },
            "codigo_estudiante": "220877073",
            "nombre": "Estudiante",
            "apellidos": "Demo",
            "email": "estudiante@demo.com",
            "password": est_hash,
            "carrera": "Ingeniería en Computación",
            "zona_horaria": "America/Mexico_City",
            "creado_en": now,
        },
        {
            "correo_institucional": "coordinador@demo.com",
            "contrasena_hash": coord_hash,
            "rol": "COORDINADOR",
            "activo": True,
            "fecha_registro": now,
            "ultimo_login": now,
            "perfil_coordinador": {
                "codigo_coordinador": "220616369",
                "nombre_completo": "Coordinador Demo",
                "clave_carrera": clave_carrera,
                "departamento": "División de Ciencias Agropecuarias e Ingenierías",
                **({"id_carrera_asignada": id_carrera} if id_carrera else {}),
            },
            "codigo_estudiante": "220616369",
            "nombre": "Coordinador",
            "apellidos": "Demo",
            "email": "coordinador@demo.com",
            "password": coord_hash,
            "carrera": "Ingeniería en Computación",
            "zona_horaria": "America/Mexico_City",
            "creado_en": now,
        }
    ]

    for u in usuarios_demo:
        existe = await col.find_one({
            "$or": [
                {"codigo_estudiante": u["codigo_estudiante"]},
                {"correo_institucional": u["correo_institucional"]},
            ]
        })
        if not existe:
            await col.insert_one(u)
            print(f"✅ Insertado {u['rol']}: {u['codigo_estudiante']}")
        else:
            await col.update_one(
                {"_id": existe["_id"]},
                {"$set": {"password": u["password"], "contrasena_hash": u["contrasena_hash"]}}
            )
            print(f"⚠️ Ya existía {u['rol']}: {u['codigo_estudiante']}, contraseña actualizada.")

    print("🏁 Seed finalizado.")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
