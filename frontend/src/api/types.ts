export type Rol = "admin" | "user";

export interface User {
    id: number;
    email: string;
    nombre: string;
    rol: Rol;
    avatar: string | null;
    bio: string | null;
}

export interface Session {
    token: string;
    user: User;
}

export interface Estudiante {
    id: number;
    dni: string;
    nombre: string;
    apellido: string;
    email: string;
    createdAt?: string;
}
export type EstudianteInput = Omit<Estudiante, "id" | "createdAt">;

export interface Profesor {
    id: number;
    dni: string;
    nombre: string;
    apellido: string;
    email: string;
    profesion: string;
    telefono: string;
    createdAt?: string;
}
export type ProfesorInput = Omit<Profesor, "id" | "createdAt">;

export interface Curso {
    id: number;
    nombre: string;
    descripcion: string;
    profesor_id: number | null;
    profesor: Profesor | null;
    createdAt?: string;
}
export interface CursoInput {
    nombre: string;
    descripcion: string;
    profesor_id: number | null;
}

export interface DashboardStats {
    estudiantes: number;
    profesores: number;
    cursos: number;
    cursosSinProfesor: number;
    estudiantesRecientes: Estudiante[];
    cargaDocente: { id: number; nombre: string; apellido: string; cursos: number }[];
}
