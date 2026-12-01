# TecnoMarket

## Sistema Web Full Stack para la gestión de ventas, productos, inventario y pedidos

TecnoMarket es una aplicación web Full Stack orientada a la comercialización de productos tecnológicos. Permite administrar productos, gestionar usuarios, registrar pedidos y controlar las operaciones mediante un panel administrativo y una tienda virtual.

## 1. Tecnologías utilizadas

**Frontend administrativo**
- Angular 16
- TypeScript
- Formularios reactivos
- Angular Router
- Servicios HTTP

**Frontend para clientes**
- React
- Next.js
- TypeScript
- Context API

**Backend**
- Node.js
- Express
- TypeScript
- API REST
- JWT
- bcrypt

**Base de datos**
- MongoDB Atlas
- Mongoose

## 2. Arquitectura del proyecto

El sistema está organizado en tres aplicaciones independientes que comparten el mismo backend y la misma base de datos.

```text
TecnoMarket/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── package.json
│   └── tsconfig.json
│
├── frontend-admin/
│   ├── src/
│   ├── angular.json
│   └── package.json
│
├── frontend-client/
│   ├── src/
│   ├── package.json
│   └── next.config.ts
│
└── README.md
```

## 3. Funcionalidades principales

### Panel administrativo
- Inicio de sesión para administradores.
- Protección de rutas y control de acceso.
- Registro, consulta, edición y eliminación de productos.
- Consulta y gestión de pedidos.
- Actualización de estados de pedidos.
- Dashboard con indicadores y estadísticas.

### Tienda virtual
- Registro e inicio de sesión de clientes.
- Consulta de productos.
- Carrito de compras.
- Registro de pedidos.
- Consulta del historial de pedidos.
- Gestión de sesiones mediante Context API.

### Backend
- Autenticación y autorización mediante JWT.
- Protección de contraseñas mediante bcrypt.
- Servicios REST para productos, usuarios y pedidos.
- Validación de solicitudes.
- Control de acceso según roles.

## 4. Base de datos

La aplicación utiliza MongoDB Atlas.

Base de datos: `TecnoMarket`

Colecciones:
- usuarios
- productos
- pedidos

La información de usuarios, productos y pedidos se almacena en MongoDB mediante Mongoose.

## 5. Instalación y configuración

### Requisitos previos

- Node.js
- npm
- Acceso a una instancia de MongoDB Atlas.

### Backend

Ingresar a la carpeta:

```bash
cd backend
npm install
```

Crear un archivo `.env` dentro de la carpeta `backend`:

```env
PORT=3001
MONGO_URI=TU_URI_DE_MONGODB_ATLAS
JWT_SECRET=TU_CLAVE_SECRETA
```

Ejecutar en desarrollo:

```bash
npm run dev
```

Compilar para producción:

```bash
npm run build
```

Iniciar en producción:

```bash
npm start
```

### Frontend administrativo Angular

Ingresar a la carpeta:

```bash
cd frontend-admin
npm install
```

Ejecutar:

```bash
npx ng serve
```

Disponible localmente en:

http://localhost:4200

### Frontend de clientes Next.js

Ingresar a la carpeta:

```bash
cd frontend-client
npm install
```

Ejecutar:

```bash
npm run dev
```

Disponible localmente en:

http://localhost:3000

## 6. Aplicación desplegada

**Panel administrativo Angular 16**

https://tecnomarket-admin.onrender.com

**Tienda virtual React y Next.js**

https://tecnomarket-cliente.onrender.com

**Backend Node.js y Express**

https://tecnomarket-api-r45h.onrender.com

**Comprobación de la API**

https://tecnomarket-api-r45h.onrender.com/api/health

## 7. Seguridad

- Las contraseñas se almacenan utilizando hash bcrypt.
- La autenticación utiliza JSON Web Tokens (JWT).
- Los recursos privados requieren autorización.
- Se aplican controles de acceso según los roles.
- Las credenciales y variables sensibles se gestionan mediante archivos de entorno.
- Los archivos `.env` no deben publicarse en GitHub.

## 8. Ejecución en producción

El backend se encuentra desplegado en Render y conectado con MongoDB Atlas.

Las interfaces Angular y Next.js se encuentran publicadas como servicios independientes en Render y consumen los servicios REST del backend.

## 9. Autoría

Proyecto académico desarrollado como trabajo final del curso de Programación Avanzada, aplicando tecnologías Full Stack.

**Proyecto:** TecnoMarket  
**Repositorio:** https://github.com/josuesito123svg/TecnoMarket
