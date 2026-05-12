# Arquitectura

backend/
├── app/
│   ├── api/v1/          # Endpoints y enrutamiento (Controllers)
│   ├── core/            # Configuración, JWT y conexión a DB
│   ├── models/          # Modelos internos que mapean con la colección en MongoDB
│   ├── schemas/         # Validaciones Pydantic para Entradas y Salidas de la API
│   ├── services/        # Lógica de negocio de los endpoints
│   └── dependencies.py  # Inyección de dependencias (Auth)
├── .env                 # Variables de entorno
├── main.py              # Punto de entrada de la aplicación
└── requirements.txt     # Dependencias del proyecto
