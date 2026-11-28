import { env } from "./env";

const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const json = (schema: object) => ({ content: { "application/json": { schema } } });
const idParam = [{ name: "id", in: "path", required: true, schema: { type: "integer" } }];

/** Genera las rutas CRUD estándar de un recurso. */
const crudPaths = (path: string, tag: string, schema: string, input: string) => ({
    [`/api/${path}`]: {
        get: {
            tags: [tag],
            summary: `Listar ${path}`,
            parameters: [
                { name: "q", in: "query", schema: { type: "string" }, description: "Búsqueda por texto" },
                { name: "page", in: "query", schema: { type: "integer" }, description: "Activa la paginación" },
                { name: "limit", in: "query", schema: { type: "integer", maximum: 100 } },
            ],
            responses: { 200: { description: "Lista", ...json({ type: "array", items: ref(schema) }) } },
        },
        post: {
            tags: [tag],
            summary: `Crear (solo admin)`,
            requestBody: { required: true, ...json(ref(input)) },
            responses: { 201: { description: "Creado", ...json(ref(schema)) }, 400: { description: "Validación" }, 403: { description: "Sin permisos" } },
        },
    },
    [`/api/${path}/{id}`]: {
        get: { tags: [tag], summary: "Obtener por id", parameters: idParam, responses: { 200: { description: "OK", ...json(ref(schema)) }, 404: { description: "No encontrado" } } },
        put: { tags: [tag], summary: "Actualizar (solo admin)", parameters: idParam, requestBody: { required: true, ...json(ref(input)) }, responses: { 200: { description: "Actualizado" } } },
        delete: { tags: [tag], summary: "Eliminar (solo admin)", parameters: idParam, responses: { 200: { description: "Eliminado" } } },
    },
});

const str = { type: "string" };
const int = { type: "integer" };

export const swaggerSpec = {
    openapi: "3.0.3",
    info: {
        title: "Hallownest Academy API",
        version: "2.0.0",
        description: "API REST para la gestión académica de Hallownest Academy: estudiantes, profesores y cursos.",
    },
    servers: [{ url: `http://localhost:${env.port}` }],
    components: {
        securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
        schemas: {
            Session: { type: "object", properties: { token: str, user: ref("User") } },
            User: { type: "object", properties: { id: int, email: str, nombre: str, rol: { type: "string", enum: ["admin", "user"] }, avatar: str, bio: str } },
            EstudianteInput: { type: "object", required: ["dni", "nombre", "apellido", "email"], properties: { dni: { type: "string", example: "10203040" }, nombre: str, apellido: str, email: str } },
            Estudiante: { allOf: [{ type: "object", properties: { id: int } }, ref("EstudianteInput")] },
            ProfesorInput: { type: "object", required: ["dni", "nombre", "apellido", "email", "profesion", "telefono"], properties: { dni: str, nombre: str, apellido: str, email: str, profesion: str, telefono: str } },
            Profesor: { allOf: [{ type: "object", properties: { id: int } }, ref("ProfesorInput")] },
            CursoInput: { type: "object", required: ["nombre", "descripcion"], properties: { nombre: str, descripcion: str, profesor_id: { type: "integer", nullable: true } } },
            Curso: { allOf: [{ type: "object", properties: { id: int, profesor: ref("Profesor") } }, ref("CursoInput")] },
        },
    },
    security: [{ bearerAuth: [] }],
    paths: {
        "/api/health": { get: { tags: ["Sistema"], summary: "Estado de la API", security: [], responses: { 200: { description: "OK" } } } },
        "/api/auth/register": {
            post: {
                tags: ["Auth"], summary: "Crear cuenta", security: [],
                requestBody: json({ type: "object", required: ["name", "email", "password"], properties: { name: str, email: str, password: { type: "string", minLength: 6 } } }),
                responses: { 201: { description: "Sesión", ...json(ref("Session")) }, 409: { description: "Email ya registrado" } },
            },
        },
        "/api/auth/login": {
            post: {
                tags: ["Auth"], summary: "Iniciar sesión", security: [],
                requestBody: json({ type: "object", required: ["email", "password"], properties: { email: { type: "string", example: "admin@hallownest.dev" }, password: { type: "string", example: "admin123" } } }),
                responses: { 200: { description: "Sesión", ...json(ref("Session")) }, 401: { description: "Credenciales incorrectas" } },
            },
        },
        "/api/auth/google": {
            post: {
                tags: ["Auth"], summary: "Iniciar sesión con Google (ID token de Firebase)", security: [],
                requestBody: json({ type: "object", required: ["idToken"], properties: { idToken: str } }),
                responses: { 200: { description: "Sesión", ...json(ref("Session")) } },
            },
        },
        "/api/users/me": { get: { tags: ["Usuario"], summary: "Usuario autenticado", responses: { 200: { description: "OK", ...json(ref("User")) } } } },
        "/api/users/profile": { put: { tags: ["Usuario"], summary: "Actualizar nombre y biografía", requestBody: json({ type: "object", properties: { nombre: str, bio: str } }), responses: { 200: { description: "OK" } } } },
        "/api/users/avatar": { put: { tags: ["Usuario"], summary: "Cambiar avatar", requestBody: json({ type: "object", properties: { avatar: str } }), responses: { 200: { description: "OK" } } } },
        "/api/stats/dashboard": { get: { tags: ["Estadísticas"], summary: "Métricas del panel", responses: { 200: { description: "OK" } } } },
        ...crudPaths("estudiantes", "Estudiantes", "Estudiante", "EstudianteInput"),
        ...crudPaths("profesores", "Profesores", "Profesor", "ProfesorInput"),
        ...crudPaths("cursos", "Cursos", "Curso", "CursoInput"),
    },
};
