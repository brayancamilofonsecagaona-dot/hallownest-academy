# Hallownest Academy

Sistema de gestión académica **full‑stack** para administrar estudiantes, profesores y cursos, con autenticación JWT, control de acceso por roles y una interfaz inspirada en el universo de *Hollow Knight*.

![Panel principal](docs/screenshots/dashboard.png)

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/TypeORM-0.3-FE0803" alt="TypeORM" />
  <img src="https://img.shields.io/badge/MySQL-8-4479A1?logo=mysql&logoColor=white" alt="MySQL" />
  <img src="https://img.shields.io/badge/Swagger-OpenAPI_3-85EA2D?logo=swagger&logoColor=black" alt="Swagger" />
</p>

## Qué hace

- **Autenticación** con email y contraseña (JWT + bcrypt) y, opcionalmente, **login con Google**: el backend verifica el token de Firebase y emite su propio JWT.
- **Roles**: el *administrador* puede crear, editar y eliminar; el *usuario* solo puede consultar. La API valida los permisos en cada ruta, no solo la interfaz.
- **CRUD completo** de estudiantes, profesores y cursos, y asignación de un profesor a cada curso.
- **Panel** con métricas reales: totales, cursos sin profesor, estudiantes recientes y carga docente.
- **Búsqueda, ordenamiento por columna y paginación** en las tablas.
- **Validación en dos capas**: en el formulario (feedback inmediato) y en la API con Joi; los errores de la API se muestran junto a cada campo.
- **Perfil** con avatar a elegir entre 12 personajes, nombre y biografía editables.
- **Documentación interactiva** de la API con Swagger en `/api/docs`.
- Interfaz **responsive** y accesible: navegación por teclado, `aria-*`, contraste, menú móvil y modales que se cierran con Escape.

## Capturas

| Login | Estudiantes |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Estudiantes](docs/screenshots/estudiantes.png) |
| **Cursos** | **Nuevo curso** |
| ![Cursos](docs/screenshots/cursos.png) | ![Modal de curso](docs/screenshots/curso-modal.png) |
| **Profesores** | **Perfil** |
| ![Profesores](docs/screenshots/profesores.png) | ![Perfil](docs/screenshots/perfil.png) |

<p align="center"><img src="docs/screenshots/mobile.png" width="300" alt="Vista móvil" /></p>

## Arquitectura

```
hallownest-academy/
├── backend/                 API REST (Node.js + Express + TypeORM + MySQL)
│   └── src/
│       ├── config/          variables de entorno, JWT y especificación OpenAPI
│       ├── controllers/     auth, usuarios, estadísticas y una fábrica CRUD genérica
│       ├── middlewares/     auth JWT, roles, validación Joi y manejo central de errores
│       ├── models/          entidades TypeORM (Usuario, Estudiante, Profesor, Curso)
│       ├── routes/          definición de rutas y permisos
│       ├── schemas/         esquemas de validación Joi
│       └── seed.ts          datos de ejemplo y usuarios demo
└── frontend/                SPA (React 19 + TypeScript + Vite)
    └── src/
        ├── api/             cliente Axios con interceptores, servicios y tipos
        ├── components/      layout, tabla de datos, modal, formularios, estados vacíos
        ├── context/         sesión (AuthContext) y notificaciones (ToastContext)
        ├── lib/             hooks useCrud/useForm, validación, avatares, Firebase
        ├── pages/           Login, Panel, Estudiantes, Profesores, Cursos, Perfil, 404
        └── styles/          sistema de diseño en CSS (tokens, componentes, layout)
```

Algunas decisiones:

- **Fábrica CRUD en el backend** (`crudFactory.ts`): los tres recursos comparten búsqueda, paginación, 404 y manejo de errores sin repetir código.
- **Errores centralizados**: los controladores lanzan `AppError` y un único middleware responde con formato consistente (incluye `409` para DNI o email duplicados).
- **Sesión robusta en el frontend**: al abrir la app se valida el token con `/users/me`; si la API responde `401` en cualquier momento, la sesión se cierra sola.
- **Code splitting**: cada página se carga bajo demanda con `React.lazy`.
- **Sin frameworks de UI**: el sistema de diseño está hecho a mano con variables CSS.

## Cómo ejecutarlo

Requisitos: **Node.js 18+** y **MySQL 8** (o MariaDB / XAMPP).

### 1. Base de datos

```sql
CREATE DATABASE hallownest_academy CHARACTER SET utf8mb4;
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # ajusta credenciales de MySQL y JWT_SECRET
npm install
npm run seed              # crea tablas, usuarios demo y datos de ejemplo
npm run dev               # http://localhost:6505  ·  docs en /api/docs
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev               # http://localhost:5173
```

### Cuentas de demo (creadas por `npm run seed`)

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@hallownest.dev` | `admin123` |
| Solo lectura | `demo@hallownest.dev` | `demo123` |

En la pantalla de login también está el botón **“Entrar con la cuenta demo”**.

### Login con Google (opcional)

1. Crea un proyecto en Firebase y habilita el proveedor de Google en *Authentication*.
2. En `frontend/.env` completa las variables `VITE_FIREBASE_*`.
3. En `backend/.env` define `FIREBASE_PROJECT_ID`.

Si no se configuran, el botón de Google simplemente no aparece.

## API

| Método | Ruta | Acceso |
|---|---|---|
| `POST` | `/api/auth/register` · `/api/auth/login` · `/api/auth/google` | Público |
| `GET` | `/api/users/me` | Autenticado |
| `PUT` | `/api/users/profile` · `/api/users/avatar` | Autenticado |
| `GET` | `/api/stats/dashboard` | Autenticado |
| `GET` | `/api/{estudiantes,profesores,cursos}` (`?q=`, `?page=&limit=`) | Autenticado |
| `GET` | `/api/{recurso}/:id` | Autenticado |
| `POST` `PUT` `DELETE` | `/api/{recurso}` · `/api/{recurso}/:id` | Administrador |

La especificación completa está en **`http://localhost:6505/api/docs`**.

## Scripts

| Carpeta | Comando | Descripción |
|---|---|---|
| backend | `npm run dev` | Servidor con recarga automática |
| backend | `npm run build && npm start` | Compila a `build/` y lo ejecuta |
| backend | `npm run seed` | Datos de ejemplo |
| backend | `npm run typecheck` | Verificación de tipos |
| frontend | `npm run dev` | Servidor de desarrollo de Vite |
| frontend | `npm run build` | Build de producción |
| frontend | `npm run lint` | ESLint |

## Créditos

Proyecto hecho por fans y sin fines comerciales. *Hollow Knight*, *Hollow Knight: Silksong*, sus personajes e imágenes pertenecen a **Team Cherry**. El código de este repositorio se publica bajo licencia MIT (ver [LICENSE](LICENSE)).

## Autor

**Brayan Camilo Fonseca Gaona** — Estudiante de Ingeniería de Software
[GitHub](https://github.com/brayancamilofonsecagaona-dot) · [LinkedIn](https://www.linkedin.com/in/brayan-camilo-fonseca-gaona-5593b43a7)
