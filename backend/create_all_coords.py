import asyncio
import re
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from datetime import datetime, timezone

client = AsyncIOMotorClient("mongodb://localhost:27017")
db = client["GestionJustificantes"]

def hash_password(plain: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain.encode('utf-8'), salt).decode('utf-8')

carreras = [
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
    "Ingeniería en Sistemas Pecuarios"
]

def clean_name(name):
    """Limpia la cadena: quita acentos, 'Licenciatura en ', 'Ingeniería en ' y espacios"""
    # Quitar prefijos comunes
    base = name.replace("Licenciatura en ", "").replace("Ingeniería en ", "").replace("Ingeniería ", "")
    # Quitar acentos y caracteres especiales, minúsculas
    base = base.lower()
    replacements = {
        'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u',
        'ñ': 'n'
    }
    for search, replace in replacements.items():
        base = base.replace(search, replace)
    # Quitar espacios y conjunciones
    base = base.replace(" ", "").replace("y", "")
    return base

async def create_coordinators():
    col = db["usuarios"]
    
    base_codigo = 100000
    
    for i, carrera in enumerate(carreras):
        short_name = clean_name(carrera)
        
        email = f"coord.{short_name}@cualtos.udg.mx"
        password_plain = f"{short_name}123"
        codigo = str(base_codigo + i)
        
        # Verificar si ya existe
        existente = await col.find_one({"carrera": carrera, "rol": "coordinador"})
        if existente:
            print(f"El coordinador de {carrera} ya existe ({existente['email']}).")
            continue
            
        # Si existe por email, eliminar para recrear
        await col.delete_many({"email": email})

        nuevo_usuario = {
            "codigo_estudiante": codigo,
            "nombre": "Coordinador",
            "apellidos": carrera,
            "email": email,
            "password": hash_password(password_plain),
            "rol": "coordinador",
            "carrera": carrera,
            "zona_horaria": "América/Mexico_City",
            "activo": True,
            "creado_en": datetime.now(timezone.utc),
        }

        await col.insert_one(nuevo_usuario)
        print(f"[{carrera}] Creado -> Email: {email} | Pass: {password_plain} | Codigo: {codigo}")

if __name__ == "__main__":
    asyncio.run(create_coordinators())
