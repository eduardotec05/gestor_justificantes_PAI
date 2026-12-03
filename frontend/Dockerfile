# ─── Etapa 1: Build de React + Vite ──────────────────────────────────────────
FROM node:22-alpine AS builder

WORKDIR /app

# Instalar dependencias aprovechando caché de capas
COPY package.json package-lock.json ./
RUN npm ci

# Copiar código fuente
COPY . .

# Argumentos de compilación para subruta de CUAltos (/app/sijaf)
ARG VITE_BASE_PATH=/app/sijaf
ARG VITE_API_URL=/app/sijaf/api/v1
ENV VITE_BASE_PATH=$VITE_BASE_PATH \
    VITE_API_URL=$VITE_API_URL

RUN npm run build

# ─── Etapa 2: Servidor Nginx de Producción ────────────────────────────────────
FROM nginx:1.27-alpine

# Instalar curl para healthchecks
RUN apk add --no-cache curl

# Copiar configuración de Nginx optimizada
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copiar artefactos estáticos compilados
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
