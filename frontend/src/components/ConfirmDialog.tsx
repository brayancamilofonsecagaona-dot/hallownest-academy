import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
    title: string;
    message: string;
    confirmLabel?: string;
    onConfirm: () => Promise<void> | void;
    onClose: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel = "Eliminar", onConfirm, onClose }: ConfirmDialogProps) {
    const [busy, setBusy] = useState(false);

    const confirm = async () => {
        setBusy(true);
        try {
            await onConfirm();
            onClose();
        } finally {
            setBusy(false);
        }
    };

    return (
        <Modal title={title} onClose={onClose} size="sm">
            <p className="confirm__message">{message}</p>
            <div className="modal__actions">
                <button className="btn btn--ghost" onClick={onClose} disabled={busy}>
                    Cancelar
                </button>
                <button className="btn btn--danger" onClick={confirm} disabled={busy}>
                    <Trash2 size={16} />
                    {busy ? "Eliminando…" : confirmLabel}
                </button>
            </div>
        </Modal>
    );
}
