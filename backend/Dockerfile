# ─── Backend Dockerfile (Producción SIJAF) ────────────────────────────────────
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app

# Instalar dependencias mínimas del sistema (curl para healthcheck)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    && rm -rf /var/lib/apt/lists/*

# Instalar dependencias de Python
COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copiar código fuente del backend
COPY . .

# Crear usuario no-root y directorios de carga
RUN groupadd -r sijaf && useradd -r -g sijaf -u 1001 sijaf \
    && mkdir -p /app/uploads/evidencias /app/uploads/avatars /app/uploads/justificantes \
    && chown -R sijaf:sijaf /app

USER sijaf

EXPOSE 8000

# Uvicorn con múltiples workers para alta concurrencia (4000+ usuarios)
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port 8000 --workers ${UVICORN_WORKERS:-4} --proxy-headers --forwarded-allow-ips='*'"]
