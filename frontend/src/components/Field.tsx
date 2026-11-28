import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

interface BaseProps {
    label: string;
    error?: string;
    hint?: string;
}

function FieldShell({ id, label, error, hint, children }: BaseProps & { id: string; children: ReactNode }) {
    return (
        <div className={`field ${error ? "field--error" : ""}`}>
            <label htmlFor={id} className="field__label">{label}</label>
            {children}
            {error ? (
                <span id={`${id}-msg`} className="field__error" role="alert">{error}</span>
            ) : hint ? (
                <span id={`${id}-msg`} className="field__hint">{hint}</span>
            ) : null}
        </div>
    );
}

export function TextField({ label, error, hint, ...props }: BaseProps & InputHTMLAttributes<HTMLInputElement>) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} error={error} hint={hint}>
            <input id={id} className="input" aria-invalid={!!error} aria-describedby={`${id}-msg`} {...props} />
        </FieldShell>
    );
}

export function TextAreaField({ label, error, hint, ...props }: BaseProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} error={error} hint={hint}>
            <textarea id={id} className="input input--textarea" aria-invalid={!!error} aria-describedby={`${id}-msg`} {...props} />
        </FieldShell>
    );
}

export function SelectField({ label, error, hint, children, ...props }: BaseProps & SelectHTMLAttributes<HTMLSelectElement>) {
    const id = useId();
    return (
        <FieldShell id={id} label={label} error={error} hint={hint}>
            <select id={id} className="input input--select" aria-invalid={!!error} {...props}>
                {children}
            </select>
        </FieldShell>
    );
}
