# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage con Nginx
FROM nginx:alpine

# Copiar el build compilado (.dist) de vite a la carpeta publica de nginx
COPY --from=builder /app/dist /usr/share/nginx/html

# Configurar nginx para servir index.html como fallback (SPA react-router)
RUN echo 'server { \
    listen 80; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html index.htm; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
