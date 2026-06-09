# 📚 Sistema de Gestión de Finanzas - Guía de Estudio

## 📋 Tabla de Contenidos

1. [Visión General del Proyecto](#visión-general-del-proyecto)
2. [Arquitectura del Sistema](#arquitectura-del-sistema)
3. [Estructura del Proyecto](#estructura-del-proyecto)
4. [Backend - API REST](#backend---api-rest)
5. [Frontend - React + TypeScript](#frontend---react--typescript)
6. [Base de Datos](#base-de-datos)
7. [Flujo de Autenticación](#flujo-de-autenticación)
8. [Módulos Principales](#módulos-principales)
9. [Guía de Estudio Paso a Paso](#guía-de-estudio-paso-a-paso)

---

## 🎯 Visión General del Proyecto

Este es un **Sistema de Gestión de Finanzas Personales** completo que permite:
- ✅ Gestionar cuentas bancarias y de caja
- ✅ Registrar transacciones (ingresos y gastos)
- ✅ Categorizar movimientos financieros
- ✅ Generar reportes y balances
- ✅ Control de usuarios con roles y permisos
- ✅ Autenticación segura con JWT
- ✅ Seguimiento de sesiones

---

## 🏗️ Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  React + TypeScript + Vite + TailwindCSS                    │
│  Puerto: 5173                                                │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP/REST API
                       │ (axios)
┌──────────────────────▼──────────────────────────────────────┐
│                        BACKEND                               │
│  Node.js + Express.js                                        │
│  Puerto: 3005                                                │
└──────────────────────┬──────────────────────────────────────┘
                       │ MySQL2
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    BASE DE DATOS                             │
│  MySQL                                                       │
│  Puerto: 3306                                                │
└─────────────────────────────────────────────────────────────┘
```

**Patrón de Arquitectura**: MVC (Model-View-Controller)
- **Model**: Lógica de acceso a datos (`model/`)
- **View**: Interfaz de usuario React (`finanzas-frontend/`)
- **Controller**: Lógica de negocio (`controller/`)

---

## 📁 Estructura del Proyecto

```
SistemaDeGestionFinanzas/
│
├── 📂 config/                    # Configuraciones
│   └── db.js                     # Conexión a MySQL
│
├── 📂 controller/                # Controladores (lógica de negocio)
│   ├── AuthController.js         # Login, registro, logout
│   ├── CategoriasController.js   # CRUD de categorías
│   ├── CuentasController.js      # CRUD de cuentas
│   ├── ReportesController.js     # Generación de reportes
│   ├── SesionesController.js     # Gestión de sesiones
│   └── TransaccionesController.js # CRUD de transacciones
│
├── 📂 middlewares/               # Middlewares
│   ├── auth.js                   # Autenticación JWT
│   ├── upload.js                 # Subida de archivos
│   └── validate.js               # Validación de datos
│
├── 📂 model/                     # Modelos (acceso a BD)
│   ├── CategoriasModel.js
│   ├── CuentasModel.js
│   ├── TransaccionesModel.js
│   └── UsuariosModel.js
│
├── 📂 routes/                    # Rutas de la API
│   ├── AuthRoute.js
│   ├── CategoriasRoute.js
│   ├── CuentasRoute.js
│   ├── ReportesRoute.js
│   ├── RolesRoute.js
│   ├── TransaccionesRoute.js
│   └── UsuariosRoute.js
│
├── 📂 services/                  # Servicios auxiliares
│   └── pdf.js                    # Generación de PDFs
│
├── 📂 validators/                # Validadores de entrada
│   ├── authValidators.js
│   ├── categoriasValidators.js
│   ├── cuentasValidators.js
│   └── transaccionesValidators.js
│
├── 📂 finanzas-frontend/         # Aplicación React
│   ├── 📂 src/
│   │   ├── 📂 api/               # Configuración de axios
│   │   ├── 📂 components/        # Componentes reutilizables
│   │   ├── 📂 context/           # Context API (AuthContext)
│   │   ├── 📂 pages/             # Páginas de la aplicación
│   │   └── 📂 types/             # Tipos TypeScript
│   │   └── App.tsx               # Componente principal
│   │   └── main.tsx              # Punto de entrada
│   └── package.json
│
├── server.js                     # Servidor Express
└── package.json                  # Dependencias del backend
```

---

## 🔧 Backend - API REST

### 1️⃣ **Punto de Entrada: `server.js`**

```javascript
// Inicia el servidor Express en el puerto 3005
// Configura middlewares globales (CORS, JSON)
// Registra todas las rutas
```

**Estudiar:**
- Cómo se inicializa Express
- Configuración de CORS
- Registro de rutas
- Middleware de archivos estáticos

---

### 2️⃣ **Configuración: `config/db.js`**

```javascript
// Crea un pool de conexiones a MySQL
// Configuración: host, user, password, database
```

**Conceptos clave:**
- Connection pooling (reutilización de conexiones)
- Configuración de MySQL con mysql2/promise

---

### 3️⃣ **Rutas: `routes/`**

Cada archivo de ruta define los endpoints de un módulo:

```javascript
// Ejemplo: routes/CuentasRoute.js
Router.get('/', requireAuth, listarCuentas);      // GET /cuentas
Router.post('/', requireAuth, crearCuenta);       // POST /cuentas
Router.get('/:id', requireAuth, obtenerCuenta);   // GET /cuentas/:id
Router.put('/:id', requireAuth, actualizarCuenta);// PUT /cuentas/:id
Router.delete('/:id', requireAuth, eliminarCuenta);// DELETE /cuentas/:id
```

**Estudiar:**
- Métodos HTTP (GET, POST, PUT, DELETE)
- Parámetros de ruta (`:id`)
- Middlewares de autenticación (`requireAuth`)
- Middlewares de roles (`requireRole`)

---

### 4️⃣ **Controladores: `controller/`**

Contienen la lógica de negocio:

```javascript
// Ejemplo: controller/CuentasController.js
export async function crearCuenta(req, res) {
  // 1. Extraer datos del body
  // 2. Validar datos
  // 3. Llamar al modelo para insertar en BD
  // 4. Devolver respuesta JSON
}
```

**Estudiar:**
- Manejo de request/response
- Try-catch para errores
- Códigos de estado HTTP (200, 201, 400, 404, 500)
- Validación de datos

---

### 5️⃣ **Modelos: `model/`**

Acceso directo a la base de datos:

```javascript
// Ejemplo: model/CuentasModel.js
export async function crearCuenta(datos) {
  const sql = 'INSERT INTO cuentas (...) VALUES (...)';
  const [result] = await db.query(sql, valores);
  return { id_cuenta: result.insertId };
}
```

**Estudiar:**
- Consultas SQL con prepared statements
- Destructuring de resultados `[rows]`
- Manejo de transacciones
- Prevención de SQL injection

---

### 6️⃣ **Middlewares: `middlewares/`**

#### **`auth.js`** - Autenticación JWT
```javascript
// Verifica el token JWT en el header Authorization
// Decodifica el token y agrega req.usuario
```

#### **`validate.js`** - Validación
```javascript
// Usa express-validator para validar datos de entrada
// Retorna errores 400 si la validación falla
```

#### **`upload.js`** - Subida de archivos
```javascript
// Configura multer para subir archivos
// Define carpetas de destino y nombres de archivo
```

**Estudiar:**
- Middleware chain (ejecución secuencial)
- JWT (JSON Web Tokens)
- Validación con express-validator
- Multer para archivos

---

## ⚛️ Frontend - React + TypeScript

### 1️⃣ **Punto de Entrada: `main.tsx`**

```typescript
// Renderiza la aplicación React
// Envuelve con AuthProvider para contexto global
// Configura React Router
```

---

### 2️⃣ **Routing: `App.tsx`**

```typescript
// Define las rutas de la aplicación
// Rutas públicas: /login, /registro
// Rutas protegidas: /dashboard, /cuentas, /transacciones, etc.
```

**Estudiar:**
- React Router v6
- Rutas protegidas con `ProtectedRoute`
- Navegación programática

---

### 3️⃣ **Context API: `context/AuthContext.tsx`**

```typescript
// Maneja el estado global de autenticación
// Funciones: login(), logout()
// Almacena: usuario, token, sessionId
```

**Estudiar:**
- Context API de React
- useState y useEffect
- LocalStorage para persistencia
- Custom hooks (useAuth)

---

### 4️⃣ **API Client: `api/axios.ts`**

```typescript
// Configura axios con baseURL
// Interceptor para agregar token automáticamente
```

**Estudiar:**
- Axios interceptors
- Headers de autorización
- Manejo de errores HTTP

---

### 5️⃣ **Páginas: `pages/`**

Cada página es un componente React:

```typescript
// Ejemplo: CuentasPage.tsx
// 1. Estado local con useState
// 2. Carga de datos con useEffect
// 3. Funciones CRUD (crear, actualizar, eliminar)
// 4. Renderizado con JSX/TSX
```

**Estudiar:**
- Hooks de React (useState, useEffect)
- Manejo de formularios
- Llamadas a API con axios
- Renderizado condicional
- Listas y keys

---

## 🗄️ Base de Datos

### Tablas Principales:

1. **`usuarios`**
   - Almacena información de usuarios
   - Contraseñas encriptadas con bcrypt

2. **`roles`**
   - Define roles (Administrador, Cajero, etc.)

3. **`usuarios_roles`**
   - Relación muchos a muchos entre usuarios y roles

4. **`cuentas`**
   - Cuentas bancarias y de caja
   - Campos: nombre, tipo, moneda, saldo inicial

5. **`categorias`**
   - Categorías de ingresos y gastos
   - Campos: nombre, tipo, color

6. **`transacciones`**
   - Movimientos financieros
   - Relaciones: cuenta, categoría, usuario

7. **`sesiones`**
   - Registro de sesiones de usuario
   - Campos: IP, navegador, fecha ingreso/salida

---

## 🔐 Flujo de Autenticación

```
1. Usuario ingresa credenciales en LoginPage
   ↓
2. Frontend envía POST /auth/login
   ↓
3. Backend verifica usuario y contraseña (bcrypt)
   ↓
4. Backend genera JWT y session_id
   ↓
5. Backend registra sesión en BD
   ↓
6. Frontend recibe token y lo guarda en localStorage
   ↓
7. Frontend agrega token en header Authorization
   ↓
8. Backend verifica token en cada request (middleware auth)
```

---

## 📦 Módulos Principales

### 1. **Autenticación**
- **Archivos**: `AuthController.js`, `AuthRoute.js`, `AuthContext.tsx`, `LoginPage.tsx`
- **Funciones**: Registro, login, logout, verificación de sesión

### 2. **Cuentas**
- **Archivos**: `CuentasController.js`, `CuentasModel.js`, `CuentasPage.tsx`
- **Funciones**: CRUD de cuentas bancarias

### 3. **Categorías**
- **Archivos**: `CategoriasController.js`, `CategoriasModel.js`, `CategoriasPage.tsx`
- **Funciones**: CRUD de categorías con filtros

### 4. **Transacciones**
- **Archivos**: `TransaccionesController.js`, `TransaccionesModel.js`, `TransaccionesPage.tsx`
- **Funciones**: CRUD de transacciones, subida de comprobantes

### 5. **Reportes**
- **Archivos**: `ReportesController.js`, `ReportesPage.tsx`, `pdf.js`
- **Funciones**: Balance, reportes PDF con Puppeteer

### 6. **Usuarios y Roles**
- **Archivos**: `UsuariosModel.js`, `UsuariosPage.tsx`, `RolesRoute.js`
- **Funciones**: Gestión de usuarios, asignación de roles

---

## 📖 Guía de Estudio Paso a Paso

### **Semana 1: Fundamentos del Backend**

#### Día 1-2: Configuración y Servidor
1. ✅ Estudiar `server.js`
   - ¿Cómo se inicia Express?
   - ¿Qué hace `app.use()`?
   - ¿Cómo se registran las rutas?

2. ✅ Estudiar `config/db.js`
   - ¿Qué es un connection pool?
   - ¿Por qué usar mysql2/promise?

#### Día 3-4: Autenticación
1. ✅ Estudiar `controller/AuthController.js`
   - Función `registrar()`: ¿Cómo se hashea la contraseña?
   - Función `login()`: ¿Cómo se verifica la contraseña?
   - ¿Qué es JWT y cómo se genera?

2. ✅ Estudiar `middlewares/auth.js`
   - ¿Cómo se verifica el token?
   - ¿Qué es `req.usuario`?

#### Día 5-7: CRUD Básico
1. ✅ Estudiar `routes/CuentasRoute.js`
   - ¿Cómo se definen las rutas?
   - ¿Qué son los middlewares?

2. ✅ Estudiar `controller/CuentasController.js`
   - Función `listar()`: ¿Cómo se obtienen datos?
   - Función `crear()`: ¿Cómo se insertan datos?
   - Función `actualizar()`: ¿Cómo se actualizan datos?
   - Función `eliminar()`: ¿Cómo se eliminan datos?

3. ✅ Estudiar `model/CuentasModel.js`
   - ¿Cómo se escriben consultas SQL?
   - ¿Qué son los prepared statements?

---

### **Semana 2: Frontend React**

#### Día 1-2: Configuración y Routing
1. ✅ Estudiar `main.tsx` y `App.tsx`
   - ¿Cómo funciona React Router?
   - ¿Qué son las rutas protegidas?

2. ✅ Estudiar `context/AuthContext.tsx`
   - ¿Qué es Context API?
   - ¿Cómo se comparte estado global?

#### Día 3-4: Componentes y Estado
1. ✅ Estudiar `pages/LoginPage.tsx`
   - ¿Cómo funciona `useState`?
   - ¿Cómo se manejan formularios?
   - ¿Cómo se llama a la API?

2. ✅ Estudiar `pages/CuentasPage.tsx`
   - ¿Cómo funciona `useEffect`?
   - ¿Cómo se cargan datos de la API?
   - ¿Cómo se actualiza el estado?

#### Día 5-7: Componentes Avanzados
1. ✅ Estudiar `pages/TransaccionesPage.tsx`
   - ¿Cómo se manejan formularios complejos?
   - ¿Cómo se suben archivos?

2. ✅ Estudiar `components/` (si existen)
   - ¿Cómo se crean componentes reutilizables?

---

### **Semana 3: Integración y Funcionalidades Avanzadas**

#### Día 1-2: Validación
1. ✅ Estudiar `validators/`
   - ¿Cómo funciona express-validator?
   - ¿Qué validaciones se aplican?

2. ✅ Estudiar `middlewares/validate.js`
   - ¿Cómo se procesan los errores de validación?

#### Día 3-4: Subida de Archivos
1. ✅ Estudiar `middlewares/upload.js`
   - ¿Cómo funciona multer?
   - ¿Dónde se guardan los archivos?

2. ✅ Estudiar endpoint de comprobantes
   - ¿Cómo se asocia un archivo a una transacción?

#### Día 5-7: Reportes y PDFs
1. ✅ Estudiar `services/pdf.js`
   - ¿Cómo funciona Puppeteer?
   - ¿Cómo se genera un PDF?

2. ✅ Estudiar `controller/ReportesController.js`
   - ¿Cómo se calculan balances?
   - ¿Cómo se generan reportes?

---

### **Semana 4: Optimización y Mejores Prácticas**

#### Día 1-2: Seguridad
1. ✅ Revisar validación de entrada
2. ✅ Revisar manejo de errores
3. ✅ Revisar autenticación y autorización

#### Día 3-4: Performance
1. ✅ Revisar consultas SQL (índices, optimización)
2. ✅ Revisar carga de datos en frontend

#### Día 5-7: Testing y Documentación
1. ✅ Probar todos los endpoints con Thunder Client
2. ✅ Documentar APIs
3. ✅ Crear casos de prueba

---

## 🎓 Conceptos Clave a Dominar

### Backend
- ✅ Express.js y middleware
- ✅ REST API design
- ✅ JWT authentication
- ✅ SQL y MySQL
- ✅ Bcrypt para contraseñas
- ✅ Express-validator
- ✅ Multer para archivos
- ✅ Puppeteer para PDFs

### Frontend
- ✅ React Hooks (useState, useEffect, useContext)
- ✅ React Router
- ✅ Context API
- ✅ TypeScript
- ✅ Axios
- ✅ TailwindCSS
- ✅ Manejo de formularios
- ✅ Manejo de estado

### General
- ✅ Arquitectura MVC
- ✅ RESTful APIs
- ✅ Autenticación y autorización
- ✅ CORS
- ✅ HTTP status codes
- ✅ Async/await
- ✅ Promises

---

## 🔍 Ejercicios Prácticos

1. **Agregar un nuevo campo a Cuentas**
   - Modificar BD, modelo, controlador y frontend

2. **Crear un nuevo módulo de Presupuestos**
   - Tabla, modelo, controlador, rutas, página

3. **Agregar filtros avanzados a Transacciones**
   - Por rango de fechas, monto, categoría

4. **Implementar paginación**
   - En el backend y frontend

5. **Agregar gráficos**
   - Usar Chart.js o Recharts

---

## 📚 Recursos Adicionales

- **Express.js**: https://expressjs.com/
- **React**: https://react.dev/
- **TypeScript**: https://www.typescriptlang.org/
- **MySQL**: https://dev.mysql.com/doc/
- **JWT**: https://jwt.io/
- **TailwindCSS**: https://tailwindcss.com/

---

## ✅ Checklist de Comprensión

Marca cuando domines cada concepto:

### Backend
- [ ] Entiendo cómo funciona Express
- [ ] Puedo crear rutas y controladores
- [ ] Entiendo los middlewares
- [ ] Sé escribir consultas SQL
- [ ] Entiendo JWT y autenticación
- [ ] Puedo validar datos de entrada
- [ ] Sé manejar errores correctamente

### Frontend
- [ ] Entiendo React Hooks
- [ ] Puedo crear componentes
- [ ] Sé usar Context API
- [ ] Entiendo React Router
- [ ] Puedo hacer llamadas a API
- [ ] Sé manejar formularios
- [ ] Entiendo TypeScript básico

### Integración
- [ ] Entiendo el flujo completo de una petición
- [ ] Puedo agregar nuevas funcionalidades
- [ ] Sé debuggear problemas
- [ ] Entiendo la arquitectura general

---

## 🚀 Próximos Pasos

1. Seguir la guía semana por semana
2. Hacer los ejercicios prácticos
3. Experimentar con nuevas funcionalidades
4. Documentar lo que aprendes
5. Construir tu propio proyecto similar

¡Buena suerte en tu estudio! 🎉
