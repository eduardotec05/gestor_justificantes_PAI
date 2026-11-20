"""
Script para inicializar o restablecer el usuario Administrador Maestro de SIJAF.
Ejecución:
    python seed_admin.py [password] [email] [codigo]
"""

import asyncio
import os
import sys
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from app.core.config import settings

MONGO_URI = settings.mongo_uri
DB_NAME = settings.mongo_db_name


def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt(12)
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')


async def seed_admin():
    pwd_raw = sys.argv[1] if len(sys.argv) > 1 else os.getenv("ADMIN_DEFAULT_PASSWORD", "Admin1234!")
    email_admin = sys.argv[2] if len(sys.argv) > 2 else os.getenv("ADMIN_DEFAULT_EMAIL", "admin@cualtos.udg.mx")
    codigo_admin = sys.argv[3] if len(sys.argv) > 3 else os.getenv("ADMIN_DEFAULT_CODIGO", "ADM0001")

    kwargs = {"tlsCAFile": "/etc/ssl/cert.pem"} if MONGO_URI.startswith("mongodb+srv://") and os.path.exists("/etc/ssl/cert.pem") else {}
    client = AsyncIOMotorClient(MONGO_URI, **kwargs)
    db = client[DB_NAME]
    col = db["usuarios"]
    now = datetime.now(timezone.utc)

    admin_hash = hash_password(pwd_raw)

    admin_doc = {
        "codigo_estudiante": codigo_admin,
        "nombre": "Administrador",
        "apellidos": "General CUAltos",
        "email": email_admin,
        "correo_institucional": email_admin,
        "password": admin_hash,
        "contrasena_hash": admin_hash,
        "rol": "admin",
        "carrera": "Secretaría Académica",
        "activo": True,
        "zona_horaria": "America/Mexico_City",
        "fecha_registro": now,
        "creado_en": now,
        "ultimo_login": now,
    }

    existente = await col.find_one({
        "$or": [
            {"rol": {"$in": ["admin", "ADMIN"]}},
            {"email": email_admin},
            {"codigo_estudiante": codigo_admin},
        ]
    })

    if not existente:
        res = await col.insert_one(admin_doc)
        print(f"✅ Administrador creado exitosamente con ID: {res.inserted_id}")
    else:
        await col.update_one(
            {"_id": existente["_id"]},
            {
                "$set": {
                    "rol": "admin",
                    "activo": True,
                    "password": admin_hash,
                    "contrasena_hash": admin_hash,
                    "email": email_admin,
                    "correo_institucional": email_admin,
                    "codigo_estudiante": codigo_admin,
                }
            }
        )
        print(f"🔄 Administrador existente actualizado exitosamente (ID: {existente['_id']}).")

    print("\n-----------------------------------------------------------")
    print("🔑 Credenciales de Administrador SIJAF:")
    print(f"   Identificador (Código / Email): {codigo_admin}  /  {email_admin}")
    print(f"   Contraseña: {pwd_raw}")
    print("-----------------------------------------------------------\n")

    client.close()


if __name__ == "__main__":
    asyncio.run(seed_admin())
