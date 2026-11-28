import { api } from "./client";
import type {
    Curso,
    CursoInput,
    DashboardStats,
    Estudiante,
    EstudianteInput,
    Profesor,
    ProfesorInput,
    Session,
    User,
} from "./types";

/** Servicio CRUD genérico para un recurso REST. */
function crud<T, Input>(path: string) {
    return {
        list: () => api.get<T[]>(`/${path}`).then((r) => r.data),
        get: (id: number) => api.get<T>(`/${path}/${id}`).then((r) => r.data),
        create: (data: Input) => api.post<T>(`/${path}`, data).then((r) => r.data),
        update: (id: number, data: Partial<Input>) => api.put<T>(`/${path}/${id}`, data).then((r) => r.data),
        remove: (id: number) => api.delete(`/${path}/${id}`).then(() => undefined),
    };
}

export const estudiantesApi = crud<Estudiante, EstudianteInput>("estudiantes");
export const profesoresApi = crud<Profesor, ProfesorInput>("profesores");
export const cursosApi = crud<Curso, CursoInput>("cursos");

export const authApi = {
    login: (email: string, password: string) =>
        api.post<Session>("/auth/login", { email, password }).then((r) => r.data),
    register: (name: string, email: string, password: string) =>
        api.post<Session>("/auth/register", { name, email, password }).then((r) => r.data),
    google: (idToken: string) => api.post<Session>("/auth/google", { idToken }).then((r) => r.data),
};

export const usersApi = {
    me: () => api.get<User>("/users/me").then((r) => r.data),
    updateProfile: (data: { nombre?: string; bio?: string }) =>
        api.put<User>("/users/profile", data).then((r) => r.data),
    updateAvatar: (avatar: string) => api.put<User>("/users/avatar", { avatar }).then((r) => r.data),
};

export const statsApi = {
    dashboard: () => api.get<DashboardStats>("/stats/dashboard").then((r) => r.data),
};
