FROM node:20-alpine AS builder

WORKDIR /app

# Instalar dependencias
COPY package*.json ./
RUN npm install

# Copiar el codigo y construir (transpilar de TS a JS)
COPY . .
RUN npm run build

# Stage de produccion
FROM node:20-alpine

WORKDIR /app

# Copiar dependencias y build de stage anterior
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist

# Variables de entorno
ENV PORT=3006
ENV NODE_ENV=production

EXPOSE 3006

# Correr compilado directo en NodeJS
CMD ["node", "dist/main"]
