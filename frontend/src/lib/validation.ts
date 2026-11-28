/** Validaciones del lado del cliente (espejo de los schemas Joi del backend). */
export type Errors<T> = Partial<Record<keyof T, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (value: string, label: string, min: number, max: number) => {
    const v = value.trim();
    if (!v) return `${label} es obligatorio`;
    if (v.length < min) return `${label} debe tener al menos ${min} caracteres`;
    if (v.length > max) return `${label} no puede exceder ${max} caracteres`;
    return undefined;
};

const dni = (v: string) => (!v ? "El DNI es obligatorio" : /^\d{8}$/.test(v) ? undefined : "El DNI debe tener 8 dígitos");
const email = (v: string) => (!v ? "El email es obligatorio" : EMAIL.test(v) ? undefined : "El email no es válido");

const clean = <T>(errors: Errors<T>): Errors<T> =>
    Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Errors<T>;

export function validatePersona(data: { dni: string; nombre: string; apellido: string; email: string }) {
    return clean({
        dni: dni(data.dni),
        nombre: text(data.nombre, "El nombre", 2, 50),
        apellido: text(data.apellido, "El apellido", 2, 50),
        email: email(data.email),
    });
}

export function validateProfesor(data: {
    dni: string; nombre: string; apellido: string; email: string; profesion: string; telefono: string;
}) {
    return clean({
        ...validatePersona(data),
        profesion: text(data.profesion, "La profesión", 3, 100),
        telefono: !data.telefono
            ? "El teléfono es obligatorio"
            : /^\d{9,15}$/.test(data.telefono) ? undefined : "El teléfono debe tener entre 9 y 15 dígitos",
    });
}

export function validateCurso(data: { nombre: string; descripcion: string }) {
    return clean({
        nombre: text(data.nombre, "El nombre", 3, 80),
        descripcion: text(data.descripcion, "La descripción", 5, 500),
    });
}

export const isValidEmail = (v: string) => EMAIL.test(v);
