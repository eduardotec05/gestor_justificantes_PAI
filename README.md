# SIJAF — Sistema Interno de Justificación Automatizado de Faltas (CUAltos · UdeG)

Plataforma web institucional que digitaliza, valida normativamente (RGEPA Art. 53 y 54: plazo de 5 días hábiles y tope del 20% de inasistencias) y certifica con código QR inmutable el trámite de justificación de faltas en el Centro Universitario de los Altos (CUAltos).

**Equipo Code Wizards:** Lizeth Gutiérrez Torres · Diego Josuan Ornelas Durán · Eduardo Domínguez Padilla  
**Stack v1.0:** React + Vite (Frontend SPA) · FastAPI / Python 3.11 (Backend REST API) · PostgreSQL 16 (3FN) · Docker Compose

## Cómo correr el proyecto en limpio

1. **Variables de entorno:** Copia `env.example.txt` a `.env` y completa `DATABASE_URL`, `JWT_SECRET` y `SMTP_HOST`.
2. **Base de datos (PostgreSQL 16):** Ejecuta `psql -U sijaf_user -d sijaf_db -f sql/schema_v1.0.sql` (crea las 9 tablas `TB-01` a `TB-09` e índices).
3. **Backend (FastAPI):** Desde `/backend`, instala dependencias (`pip install -r requirements.txt`) y corre `uvicorn main:app --reload --port 8000`.
4. **Frontend (React + Vite):** Desde `/Frontend`, ejecuta `npm install && npm run dev` (`http://localhost:5173`).

## Estructura del Repositorio (Entrega P08 · DDS IEEE 1016)

* `/docs` — Índice de documentación oficial (ERS, DDS IEEE 1016 v1.0, Paquete Arquitectónico, UI/UX, P07, Estimación y Actas).
* `/uml` — Enlaces editables y catálogo de diagramas UML (Clases `CL-01`–`CL-09`, Componentes C4 `CMP-01`–`CMP-12`, Despliegue y E/R).
* `/sql` — Script DDL ejecutable en limpio [`schema_v1.0.sql`](sql/schema_v1.0.sql) (PostgreSQL 16, 3FN, `TB-01`–`TB-09`).
* `/figma-links` — Enlace al [Prototipo Figma Navegable](https://www.figma.com/design/vPJ6mHRJ7bYSSbakiyR50S/SIJAF---Proto?node-id=162-1386&t=ZiiGTA4bdhtav01u-1), Guía de Estilo y mapa de vistas `UI-01`–`UI-08`.
* `/Frontend` y `/backend` — Código fuente de la aplicación web.

## Enlaces Críticos de Entrega (Lectura Pública)

* **DDS IEEE 1016 v1.0:** [CodeWizards_SIJAF_P08_DDS_v1.0](https://docs.google.com/document/d/1LwD62h7bsaxONum-Tgf1KFnhBVNfMdW756VFt1TNZrg/edit?usp=drivesdk)
* **Matriz de Trazabilidad (P07):** [CodeWizards_SIJAF_P07_Trazabilidad_v1.0](https://docs.google.com/spreadsheets/d/1mHV77WholV4cbFZmq4K7v_3Tiw2uHIjeRu8cwibjvVo/edit?usp=drivesdk)
* **Estimación (Puntos de Función):** [CodeWizards_SIJAF_Estimacion_v1.0](https://docs.google.com/spreadsheets/d/1zSHWEWZhHF0nCr1yw3HAuAzNT-d4eQTseL_JVf7ru3g/edit?usp=drivesdk)
* **Prototipo Figma:** [SIJAF — Proto](https://www.figma.com/design/vPJ6mHRJ7bYSSbakiyR50S/SIJAF---Proto?node-id=162-1386&t=ZiiGTA4bdhtav01u-1)
