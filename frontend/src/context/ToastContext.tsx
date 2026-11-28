import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";

type ToastKind = "success" | "error";
interface Toast {
    id: number;
    kind: ToastKind;
    message: string;
}

interface ToastApi {
    success: (message: string) => void;
    error: (message: string) => void;
}

const ToastContext = createContext<ToastApi | null>(null);
let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);

    const push = useCallback(
        (kind: ToastKind, message: string) => {
            const id = nextId++;
            setToasts((t) => [...t.slice(-3), { id, kind, message }]);
            setTimeout(() => dismiss(id), kind === "error" ? 6000 : 3500);
        },
        [dismiss]
    );

    const api = useMemo<ToastApi>(
        () => ({ success: (m) => push("success", m), error: (m) => push("error", m) }),
        [push]
    );

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className="toast-stack" role="status" aria-live="polite">
                {toasts.map((t) => (
                    <div key={t.id} className={`toast toast--${t.kind}`}>
                        {t.kind === "success" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                        <span>{t.message}</span>
                        <button className="icon-btn icon-btn--ghost" onClick={() => dismiss(t.id)} aria-label="Cerrar aviso">
                            <X size={16} />
                        </button>
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast debe usarse dentro de <ToastProvider>");
    return ctx;
}
