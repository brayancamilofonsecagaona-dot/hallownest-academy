import { useState, type ChangeEvent, type FormEvent } from "react";
import { getErrorMessage, getFieldErrors } from "../api/client";

type FieldErrors<T> = Partial<Record<keyof T | "form", string>>;

/**
 * Estado de formulario con validación en cliente y errores por campo devueltos por la API.
 */
export function useForm<T extends Record<string, string>>(
    initial: T,
    validate: (values: T) => Partial<Record<keyof T, string>>,
    onSubmit: (values: T) => Promise<void>
) {
    const [values, setValues] = useState<T>(initial);
    const [errors, setErrors] = useState<FieldErrors<T>>({});
    const [submitting, setSubmitting] = useState(false);

    const bind = (field: keyof T) => ({
        name: String(field),
        value: values[field],
        error: errors[field],
        onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
            setValues((v) => ({ ...v, [field]: e.target.value }));
            if (errors[field]) setErrors((er) => ({ ...er, [field]: undefined }));
        },
    });

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const clientErrors = validate(values);
        if (Object.keys(clientErrors).length) {
            setErrors(clientErrors);
            return;
        }
        setSubmitting(true);
        try {
            await onSubmit(values);
        } catch (err) {
            setErrors({ ...getFieldErrors(err), form: getErrorMessage(err) } as FieldErrors<T>);
        } finally {
            setSubmitting(false);
        }
    };

    return { values, errors, submitting, bind, handleSubmit };
}
