import asyncio
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt

# Configuración básica
MONGO_URI = "mongodb://localhost:27017"
DB_NAME = "GestionJustificantes"

def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')

async def seed():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client[DB_NAME]
    col = db["usuarios"]

    usuarios_demo = [
        {
            "codigo_estudiante": "220877073",
            "nombre": "Estudiante",
            "apellidos": "Demo",
            "email": "estudiante@demo.com",
            "password": hash_password("estudiante123"),
            "rol": "estudiante",
            "carrera": "Ingeniería en Computación",
            "zona_horaria": "America/Mexico_City",
            "activo": True,
            "creado_en": datetime.now(timezone.utc),
        },
        {
            "codigo_estudiante": "220616369",
            "nombre": "Coordinador",
            "apellidos": "Demo",
            "email": "coordinador@demo.com",
            "password": hash_password("coordinador123"),
            "rol": "coordinador",
            "carrera": "Ingeniería en Computación",
            "zona_horaria": "America/Mexico_City",
            "activo": True,
            "creado_en": datetime.now(timezone.utc),
        }
    ]

    for u in usuarios_demo:
        # Verificar si ya existe para no duplicar
        existe = await col.find_one({"codigo_estudiante": u["codigo_estudiante"]})
        if not existe:
            await col.insert_one(u)
            print(f"✅ Insertado {u['rol']}: {u['codigo_estudiante']}")
        else:
            # Actualizar contraseña por si acaso
            await col.update_one(
                {"_id": existe["_id"]},
                {"$set": {"password": u["password"]}}
            )
            print(f"⚠️ Ya existía {u['rol']}: {u['codigo_estudiante']}, contraseña actualizada.")

    print("🏁 Seed finalizado.")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed())
