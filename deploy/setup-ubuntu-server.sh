#!/usr/bin/env bash
# ══════════════════════════════════════════════════════════════════════════════
# Script de Inicialización y Despliegue en Ubuntu Server (apps.cualtos)
# Uso: bash deploy/setup-ubuntu-server.sh
# ══════════════════════════════════════════════════════════════════════════════
set -euo pipefail

DEPLOY_DIR="${1:-/home/sftp/sijaf}"
REPO_URL="https://github.com/eduardotec05/gestor_justificantes_PAI.git"

echo "============================================================"
echo " 🛠️  Preparando Ubuntu Server para SIJAF (CUAltos)"
echo "============================================================"

# 1. Verificar Docker y Docker Compose
if ! command -v docker &> /dev/null; then
    echo "📦 Instalando Docker Engine..."
    sudo apt-get update
    sudo apt-get install -y ca-certificates curl gnupg git
    sudo install -m 0755 -d /etc/apt/keyrings
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    sudo chmod a+r /etc/apt/keyrings/docker.gpg
    echo \
      "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
      $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
      sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
    sudo apt-get update
    sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
    sudo usermod -aG docker "$USER" || true
fi

echo "✅ Docker instalado: $(docker --version)"
echo "✅ Docker Compose: $(docker compose version)"

# 2. Clonar o actualizar repositorio
if [ ! -d "$DEPLOY_DIR/.git" ]; then
    echo "📥 Clonando repositorio en $DEPLOY_DIR..."
    sudo mkdir -p "$DEPLOY_DIR"
    sudo chown -R "$USER":"$USER" "$DEPLOY_DIR"
    git clone -b main "$REPO_URL" "$DEPLOY_DIR"
else
    echo "🔄 Repositorio ya existe en $DEPLOY_DIR, actualizando..."
    cd "$DEPLOY_DIR"
    git fetch origin main
    git reset --hard origin/main
fi

cd "$DEPLOY_DIR"

# 3. Generar archivo .env de producción con secretos criptográficos si no existe
if [ ! -f "$DEPLOY_DIR/.env" ]; then
    echo "🔐 Generando archivo .env con claves criptográficas aleatorias..."
    JWT_SECRET=$(openssl rand -hex 32)
    MONGO_PASS=$(openssl rand -hex 18)

    cp .env.production.example .env
    sed -i "s|REEMPLAZA_CON_UNA_CLAVE_HEX_DE_64_CARACTERES_GENERADA_CON_OPENSSL|${JWT_SECRET}|g" .env
    sed -i "s|REEMPLAZA_CON_PASSWORD_SEGURO_MONGODB|${MONGO_PASS}|g" .env
    chmod 600 .env
    echo "✅ Archivo .env generado y protegido (chmod 600)."
else
    echo "ℹ️  Archivo .env ya existente, conservando configuración actual."
fi

# 4. Construir y levantar contenedores
echo "🐳 Construyendo y levantando stack Docker..."
docker compose up -d --build --remove-orphans

# 5. Esperar a que el backend esté saludable e inicializar coordinadores
echo "⏳ Esperando a que la API responda healthcheck..."
for i in $(seq 1 30); do
    if curl -fsS http://127.0.0.1:8095/app/sijaf/api/v1/health > /dev/null 2>&1; then
        echo "✅ Stack SIJAF saludable!"
        break
    fi
    sleep 2
done

echo "🌱 Inicializando cuentas de coordinadores de carrera..."
docker compose exec -T backend python create_all_coords.py || true
docker compose exec -T backend python seed.py || true
docker compose exec -T backend python seed_admin.py || true

echo "============================================================"
echo " 🎉 SIJAF desplegado exitosamente en el puerto 8095"
echo "    Healthcheck: http://127.0.0.1:8095/app/sijaf/api/v1/health"
echo "    Web App:     http://127.0.0.1:8095/app/sijaf/"
echo "============================================================"
