# ---------- Etapa 1: build ----------
FROM node:24-alpine AS build

WORKDIR /app

RUN npm install -g pnpm@12.23.0

# Instalar dependencias primero para aprovechar la caché de capas
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .

# URL pública de la API. Vite la incrusta en el JS durante el build, así que debe
# pasarse como build arg (cambiarla requiere reconstruir la imagen).
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN pnpm build

# ---------- Etapa 2: servir con nginx ----------
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
