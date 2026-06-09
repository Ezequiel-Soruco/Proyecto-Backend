# Resumen de Modificaciones

A continuación se detallan todas las correcciones y modificaciones realizadas en el proyecto para lograr que el backend, la base de datos y el frontend funcionen y se comuniquen correctamente.

## 1. Configuración de Base de Datos y Puerto MySQL
**Archivos modificados:**
- `finanzas-backend-nest/src/app.module.ts`
- `docker-compose.yml`
- `k8s/mysql.yaml`, `k8s/backend.yaml`
- `seed.js`, `finanzas-backend-nest/seed_db.js`, `finanzas-backend-nest/fix_passwords.js`, `finanzas-backend-nest/check_users.js`, `config/db.js`

**Cambios realizados:**
- Se cambió el puerto de conexión a MySQL de `3306` a `3307` para que coincidiera con la configuración local de Laragon.
- Se renombró la base de datos esperada de `finanzas_db` a `finanzas` en todo el proyecto.

**Ejemplo de código (`app.module.ts`):**
```typescript
TypeOrmModule.forRoot({
  type: 'mysql',
  host: '127.0.0.1',
  port: 3307, // Antes 3306
  username: 'root',
  password: '',
  database: 'finanzas', // Antes finanzas_db
  autoLoadEntities: true,
  synchronize: true,
})
```

## 2. Configuración del Puerto del Backend
**Archivo modificado:** `finanzas-backend-nest/src/main.ts`

**Cambios realizados:**
El frontend enviaba las peticiones al puerto `3005`, pero el backend estaba levantando en el `3006`. Se ajustó el backend para usar el `3005`.

**Código modificado:**
```typescript
// Antes: const PORT = process.env.PORT || 3006;
const PORT = process.env.PORT || 3005;
await app.listen(PORT);
```

## 3. Corrección en el Registro de Usuarios (Frontend)
**Archivo modificado:** `finanzas-frontend/src/pages/RegistroPage.tsx`

**Cambios realizados:**
1. La ruta de la API estaba apuntando a `/auth/registro`, pero el backend la tenía configurada en `/usuarios/registro`.
2. Los nombres de los campos que enviaba el formulario no coincidían con el DTO (`RegisterUsuarioDto`) que esperaba el backend.

**Código modificado:**
```typescript
// Antes:
const response = await api.post("/auth/registro", { 
  nombres: values.nombres.trim(),
  apellidos: values.apellidos.trim(),
  correo: values.correo.trim().toLowerCase(),
  usuario: values.usuario.trim(),
  contrasena: values.contrasena,
});

// Ahora:
const response = await api.post("/usuarios/registro", {
  nombres_usuario: values.nombres.trim(),
  apellidos_usuario: values.apellidos.trim(),
  correo_electronico: values.correo.trim().toLowerCase(),
  nombre_usuario: values.usuario.trim(),
  contrasena: values.contrasena,
});
```

## 4. Corrección de Endpoints Faltantes (Backend)
**Archivo modificado:** `finanzas-backend-nest/src/reportes/reportes.controller.ts`

**Cambios realizados:**
El dashboard del frontend intentaba consultar datos a las rutas `/reportes/resumen-mensual` y `/reportes/saldos-por-cuenta`, las cuales no existían. Se agregaron apuntando al servicio existente `getBalance()`.

**Código añadido:**
```typescript
    @Get('resumen-mensual')
    @UseGuards(JwtAuthGuard)
    async getResumenMensual() {
        const data = await this.reportesService.getBalance();
        return data.resumenMensual;
    }

    @Get('saldos-por-cuenta')
    @UseGuards(JwtAuthGuard)
    async getSaldosPorCuenta() {
        const data = await this.reportesService.getBalance();
        return data.saldos;
    }
```

## 5. Implementación con Docker (Opcional)
**Archivo:** `docker-compose.yml`

El proyecto incluye un archivo `docker-compose.yml` en la raíz que permite levantar todo el ecosistema (Base de datos, Backend y Frontend) con un solo comando utilizando contenedores aislados.

**Fragmento de implementación (`docker-compose.yml`):**
```yaml
version: '3.8'
services:
  db:
    image: mysql:8.0
    container_name: finanzas-db
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: finanzas
    ports:
      - "3306:3306"
  backend:
    build:
      context: ./finanzas-backend-nest
      dockerfile: Dockerfile
    container_name: finanzas-nest-backend
    ports:
      - "3006:3006"
    depends_on:
      - db
  frontend:
    build:
      context: ./finanzas-frontend-react
      dockerfile: Dockerfile
    container_name: finanzas-react-frontend
    ports:
      - "8080:80"
    depends_on:
      - backend
```

**Cómo ejecutarlo:**
Abre la terminal en la raíz del proyecto (asegurándote de detener primero tu Laragon u otros servicios para no chocar puertos) y ejecuta:
```bash
docker-compose up -d --build
```

## 6. Implementación con Kubernetes (Opcional)
**Archivos:** Carpeta `k8s/` (`mysql.yaml`, `backend.yaml`, `frontend.yaml`)

El proyecto también incluye manifiestos para desplegar la arquitectura completa en un clúster de Kubernetes (como Minikube, EKS, GKE, etc.). Estos archivos configuran *Deployments* y *Services* para cada componente de la aplicación.

**Fragmento de implementación (`k8s/backend.yaml`):**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend-deployment
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: finanzas-nest-backend:latest
        imagePullPolicy: IfNotPresent
        ports:
        - containerPort: 3006
        env:
        - name: DB_HOST
          value: "mysql"
        - name: DB_NAME
          value: "finanzas"
```

**Cómo ejecutarlo:**
Con tu clúster activo y kubectl configurado, ejecuta desde la raíz:
```bash
kubectl apply -f k8s/mysql.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
```
