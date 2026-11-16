import asyncio, os
import re
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
from datetime import datetime, timezone
from app.core.config import settings

_kwargs = {"tlsCAFile": "/etc/ssl/cert.pem"} if settings.mongo_uri.startswith("mongodb+srv://") and os.path.exists("/etc/ssl/cert.pem") else {}
client = AsyncIOMotorClient(settings.mongo_uri, **_kwargs)
db = client[settings.mongo_db_name]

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
        existente = await col.find_one({
            "carrera": carrera,
            "rol": {"$in": ["coordinador", "COORDINADOR"]}
        })
        if existente:
            print(f"El coordinador de {carrera} ya existe ({existente.get('email') or existente.get('correo_institucional')}).")
            continue
            
        # Si existe por email, eliminar para recrear
        await col.delete_many({"$or": [{"email": email}, {"correo_institucional": email}]})

        carrera_doc = await db["carreras"].find_one({"nombre_carrera": carrera})
        id_carrera = carrera_doc["_id"] if carrera_doc else None
        clave_carrera = carrera_doc["clave_carrera"] if carrera_doc else carrera
        depto = carrera_doc["division_departamento"] if carrera_doc else "Departamento Académico"
        now = datetime.now(timezone.utc)
        pwd_hash = hash_password(password_plain)

        nuevo_usuario = {
            "correo_institucional": email,
            "contrasena_hash": pwd_hash,
            "rol": "COORDINADOR",
            "activo": True,
            "fecha_registro": now,
            "ultimo_login": now,
            "perfil_coordinador": {
                "codigo_coordinador": codigo,
                "nombre_completo": f"Coordinador {carrera}",
                "clave_carrera": clave_carrera,
                "departamento": depto,
                **({"id_carrera_asignada": id_carrera} if id_carrera else {}),
            },
            "codigo_estudiante": codigo,
            "nombre": "Coordinador",
            "apellidos": carrera,
            "email": email,
            "password": pwd_hash,
            "carrera": carrera,
            "zona_horaria": "America/Mexico_City",
            "creado_en": now,
        }

        await col.insert_one(nuevo_usuario)
        print(f"[{carrera}] Creado -> Email: {email} | Pass: {password_plain} | Codigo: {codigo}")

if __name__ == "__main__":
    asyncio.run(create_coordinators())
