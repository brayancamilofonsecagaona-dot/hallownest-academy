import axios, { AxiosError } from "axios";

export const TOKEN_KEY = "hallownest.token";

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:6505/api",
    headers: { "Content-Type": "application/json" },
    timeout: 10_000,
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

/** Evento global que AuthContext escucha para cerrar sesión cuando el token expira. */
export const SESSION_EXPIRED_EVENT = "hallownest:session-expired";

api.interceptors.response.use(
    (res) => res,
    (error: AxiosError) => {
        const isAuthCall = error.config?.url?.startsWith("/auth/");
        if (error.response?.status === 401 && !isAuthCall) {
            window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
        }
        return Promise.reject(error);
    }
);

interface ApiErrorBody {
    message?: string;
    errors?: { field: string; message: string }[];
}

/** Traduce cualquier error (red, validación, servidor) a un mensaje legible. */
export function getErrorMessage(error: unknown, fallback = "Algo salió mal"): string {
    if (axios.isAxiosError<ApiErrorBody>(error)) {
        if (!error.response) {
            return "No se pudo conectar con el servidor. ¿Está la API encendida?";
        }
        return error.response.data?.message ?? fallback;
    }
    if (error instanceof Error) return error.message;
    return fallback;
}

/** Errores de validación por campo devueltos por la API (Joi). */
export function getFieldErrors(error: unknown): Record<string, string> {
    if (axios.isAxiosError<ApiErrorBody>(error) && error.response?.data?.errors) {
        return Object.fromEntries(error.response.data.errors.map((e) => [e.field, e.message]));
    }
    return {};
}
