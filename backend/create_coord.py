import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from datetime import datetime, timezone

# Conexión directa a MongoDB para el script
client = AsyncIOMotorClient("mongodb://localhost:27017")
db = client["GestionJustificantes"]

def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')

async def create_coordinator():
    col = db["usuarios"]
    email = "coord.ingcomputacion@cualtos.udg.mx"
    codigo = "123456"
    
    # Verificar si ya existe
    existente = await col.find_one({"$or": [{"email": email}, {"codigo_estudiante": codigo}]})
    if existente:
        print("El coordinador ya existe.")
        return

    nuevo_usuario = {
        "codigo_estudiante": codigo,
        "nombre": "Miguel Angel",
        "apellidos": "Sanabria Valdez",
        "email": email,
        "password": hash_password("Password123!"),
        "rol": "coordinador",
        "carrera": "Ingeniería en Computación",
        "zona_horaria": "América/Mexico_City (GMT-6)",
        "activo": True,
        "creado_en": datetime.now(timezone.utc),
    }

    result = await col.insert_one(nuevo_usuario)
    print(f"Coordinador creado exitosamente con ID: {result.inserted_id}")

if __name__ == "__main__":
    asyncio.run(create_coordinator())
