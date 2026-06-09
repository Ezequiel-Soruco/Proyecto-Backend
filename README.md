# 💰 Sistema de Gestión de Finanzas

Sistema web para la gestión de finanzas personales. Permite registrar transacciones, manejar cuentas, categorías, presupuestos, metas de ahorro y generar reportes en PDF/Excel.

---

## 🗂️ Estructura del Proyecto

```
SistemaDeGestionFinanzas/
├── SistemaDeGestionFinanzas/
│   ├── server.js                  # Backend principal (Node.js + Express) — Puerto 3005
│   ├── config/db.js               # Configuración de base de datos MySQL
│   ├── routes/                    # Rutas de la API REST
│   ├── model/                     # Modelos de datos
│   ├── middlewares/               # Middlewares (auth, validación, uploads)
│   ├── finanzas-backend-nest/     # Backend alternativo con NestJS — Puerto 3006
│   ├── finanzas-frontend/         # Frontend Vue/TypeScript (Vite) — Puerto 5173
│   ├── finanzas-frontend-react/   # Frontend React/TypeScript (Vite) — Puerto 5174
│   ├── setup_db_final.sql         # Script SQL para crear la base de datos
│   ├── setup_roles.sql            # Script SQL para roles y permisos
│   ├── inserts_datos_prueba.sql   # Datos de prueba
│   └── docker-compose.yml         # Despliegue con Docker
```

---

## ✅ Requisitos Previos

Asegúrate de tener instalado lo siguiente antes de empezar:

| Herramienta | Versión mínima | Descarga |
|---|---|---|
| Node.js | v18+ | https://nodejs.org |
| npm | v9+ | (incluido con Node.js) |
| MySQL | v8.0+ | https://dev.mysql.com/downloads/ |
| Git | Cualquier versión reciente | https://git-scm.com |

> **Opcional (para Docker):** Docker Desktop — https://www.docker.com/products/docker-desktop

---

## 🚀 Instalación — Opción A: Manual (sin Docker)

### 1. Clonar el repositorio

```bash
git clone https://github.com/Ezequiel-Soruco/Proyecto-Backend.git
cd Proyecto-Backend/SistemaDeGestionFinanzas
```

---

### 2. Configurar la base de datos MySQL

1. Abrir MySQL Workbench o la terminal de MySQL e iniciar sesión:
   ```sql
   mysql -u root -p
   ```

2. Ejecutar los scripts en este orden:
   ```sql
   source setup_db_final.sql;
   source setup_roles.sql;
   source inserts_datos_prueba.sql;
   ```

3. Verificar que la base de datos `finanzas` fue creada:
   ```sql
   SHOW DATABASES;
   USE finanzas;
   SHOW TABLES;
   ```

---

### 3. Configurar la conexión a la base de datos

Editar el archivo `config/db.js` con tus credenciales de MySQL:

```js
export const db = mysql.createPool({
  host: 'localhost',
  user: 'root',       // Tu usuario de MySQL
  password: '',       // Tu contraseña de MySQL
  database: 'finanzas',
});
```

---

### 4. Instalar y ejecutar el Backend (Node.js + Express)

```bash
# Desde la carpeta SistemaDeGestionFinanzas/
npm install
npm start
```

La API estará disponible en: **http://localhost:3005**

Para verificar que funciona, abrir en el navegador:
```
http://localhost:3005/
```
Deberías ver: `{ "ok": true, "name": "API finanzas_app" }`

---

### 5. Instalar y ejecutar el Backend alternativo (NestJS)

> Solo si deseas usar el backend con NestJS en lugar del Express.

```bash
cd finanzas-backend-nest
npm install
npm run start:dev
```

La API NestJS estará disponible en: **http://localhost:3006**

Configurar las variables de entorno creando un archivo `.env` dentro de `finanzas-backend-nest/`:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASS=       # Tu contraseña de MySQL
DB_NAME=finanzas
JWT_SECRET=tu_clave_secreta_aqui
```

---

### 6. Instalar y ejecutar el Frontend React

```bash
cd finanzas-frontend-react
npm install
npm run dev
```

El frontend estará disponible en: **http://localhost:5174**

---

### 7. Instalar y ejecutar el Frontend Vue (alternativo)

```bash
cd finanzas-frontend
npm install
npm run dev
```

El frontend Vue estará disponible en: **http://localhost:5173**

---

## 🐳 Instalación — Opción B: Docker Compose

Si tienes Docker instalado, puedes levantar todo el proyecto con un solo comando.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Ezequiel-Soruco/Proyecto-Backend.git
cd Proyecto-Backend/SistemaDeGestionFinanzas
```

### 2. Levantar los servicios

```bash
docker-compose up --build
```

Esto iniciará automáticamente:
| Servicio | URL |
|---|---|
| Base de datos MySQL | `localhost:3306` |
| Backend NestJS | http://localhost:3006 |
| Frontend React | http://localhost:8080 |

### 3. Detener los servicios

```bash
docker-compose down
```

---

## 📡 Endpoints principales de la API

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/login` | Iniciar sesión |
| POST | `/auth/register` | Registrar usuario |
| GET | `/cuentas` | Listar cuentas |
| POST | `/cuentas` | Crear cuenta |
| GET | `/transacciones` | Listar transacciones |
| POST | `/transacciones` | Crear transacción |
| GET | `/categorias` | Listar categorías |
| GET | `/reportes` | Generar reporte |
| GET | `/usuarios` | Listar usuarios (admin) |

---

## 👤 Credenciales de prueba

Después de ejecutar `inserts_datos_prueba.sql`, puedes iniciar sesión con:

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | admin@finanzas.com | admin123 |
| Usuario | usuario@finanzas.com | user123 |

---

## 🛠️ Tecnologías utilizadas

**Backend:**
- Node.js + Express.js
- NestJS + TypeORM
- MySQL 8
- JWT para autenticación
- Puppeteer para generación de PDF

**Frontend:**
- React 19 + TypeScript
- Vite
- Tailwind CSS
- Recharts (gráficas)
- jsPDF + xlsx (exportación)

**Infraestructura:**
- Docker + Docker Compose
- Kubernetes (carpeta `k8s/`)

---

## 📋 Solución de problemas comunes

**Error: `Cannot connect to MySQL`**
- Verificar que MySQL esté corriendo: `net start mysql` (Windows)
- Verificar las credenciales en `config/db.js`

**Error: `Port 3005 already in use`**
- Cambiar el puerto en `server.js`: `const PORT = 3005;`

**Error: `npm install` falla**
- Verificar versión de Node.js: `node --version` (debe ser v18+)
- Limpiar caché: `npm cache clean --force`

---

## 📄 Licencia

ISC — Ezequiel Soruco © 2025
