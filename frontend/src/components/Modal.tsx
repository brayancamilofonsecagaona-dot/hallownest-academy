import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface ModalProps {
    title: string;
    description?: string;
    onClose: () => void;
    children: ReactNode;
    size?: "sm" | "md" | "lg";
}

/** Diálogo accesible: cierra con Escape o clic fuera y enfoca el primer campo. */
export function Modal({ title, description, onClose, children, size = "md" }: ModalProps) {
    const panelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";

        const first = panelRef.current?.querySelector<HTMLElement>("input, select, textarea, button:not(.modal__close)");
        first?.focus();

        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    return createPortal(
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
            <div
                ref={panelRef}
                className={`modal modal--${size}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <header className="modal__header">
                    <div>
                        <h2 id="modal-title" className="modal__title">{title}</h2>
                        {description && <p className="modal__description">{description}</p>}
                    </div>
                    <button className="icon-btn icon-btn--ghost modal__close" onClick={onClose} aria-label="Cerrar">
                        <X size={18} />
                    </button>
                </header>
                {children}
            </div>
        </div>,
        document.body
    );
}
