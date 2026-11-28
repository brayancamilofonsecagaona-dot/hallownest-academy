import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { estudiantesApi } from "../api/services";
import type { Estudiante, EstudianteInput } from "../api/types";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DataTable, type Column } from "../components/DataTable";
import { TextField } from "../components/Field";
import { Modal } from "../components/Modal";
import { EmptyState, ErrorState, Initials, PageHeader, SearchBox, TableSkeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useCrud } from "../lib/useCrud";
import { useForm } from "../lib/useForm";
import { validatePersona } from "../lib/validation";

const EMPTY: EstudianteInput = { dni: "", nombre: "", apellido: "", email: "" };

const matches = (e: Estudiante, q: string) =>
    `${e.nombre} ${e.apellido} ${e.email} ${e.dni}`.toLowerCase().includes(q.toLowerCase());

export default function Estudiantes() {
    const { isAdmin } = useAuth();
    const { items, loading, error, reload, save, remove } = useCrud(estudiantesApi, "Estudiante");
    const [query, setQuery] = useState("");
    const [editing, setEditing] = useState<Estudiante | "new" | null>(null);
    const [deleting, setDeleting] = useState<Estudiante | null>(null);

    const rows = useMemo(() => items.filter((e) => matches(e, query)), [items, query]);

    const columns: Column<Estudiante>[] = [
        {
            key: "nombre",
            header: "Estudiante",
            sortValue: (e) => `${e.nombre} ${e.apellido}`,
            render: (e) => (
                <span className="cell-person">
                    <Initials name={`${e.nombre} ${e.apellido}`} />
                    <span>
                        <strong>{e.nombre} {e.apellido}</strong>
                        <small className="show-sm">{e.email}</small>
                    </span>
                </span>
            ),
        },
        { key: "dni", header: "DNI", sortValue: (e) => e.dni, render: (e) => <code className="mono">{e.dni}</code> },
        { key: "email", header: "Email", className: "hide-sm", sortValue: (e) => e.email, render: (e) => <a href={`mailto:${e.email}`} className="link">{e.email}</a> },
    ];

    return (
        <div className="page">
            <PageHeader
                eyebrow="Gestión"
                title="Estudiantes"
                subtitle={loading ? "Cargando…" : `${items.length} registrados`}
                actions={isAdmin && (
                    <button className="btn btn--primary" onClick={() => setEditing("new")}>
                        <Plus size={18} /> Nuevo estudiante
                    </button>
                )}
            />

            <div className="toolbar">
                <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre, email o DNI" />
            </div>

            {error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : loading ? (
                <TableSkeleton />
            ) : rows.length === 0 ? (
                <EmptyState
                    image="/avatars/sherma.webp"
                    title={query ? "Sin resultados" : "Todavía no hay estudiantes"}
                    text={query ? `Ningún estudiante coincide con “${query}”.` : "Registra el primer estudiante de la academia."}
                    action={isAdmin && !query && (
                        <button className="btn btn--primary" onClick={() => setEditing("new")}><Plus size={18} /> Crear estudiante</button>
                    )}
                />
            ) : (
                <DataTable
                    rows={rows}
                    columns={columns}
                    rowKey={(e) => e.id}
                    actions={isAdmin ? (e) => (
                        <>
                            <button className="icon-btn" onClick={() => setEditing(e)} aria-label={`Editar a ${e.nombre}`} title="Editar"><Pencil size={16} /></button>
                            <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(e)} aria-label={`Eliminar a ${e.nombre}`} title="Eliminar"><Trash2 size={16} /></button>
                        </>
                    ) : undefined}
                />
            )}

            {editing && (
                <EstudianteForm
                    estudiante={editing === "new" ? null : editing}
                    onClose={() => setEditing(null)}
                    onSave={async (data) => {
                        await save(data, editing === "new" ? undefined : editing.id);
                        setEditing(null);
                    }}
                />
            )}

            {deleting && (
                <ConfirmDialog
                    title="Eliminar estudiante"
                    message={`¿Seguro que quieres eliminar a ${deleting.nombre} ${deleting.apellido}? Esta acción no se puede deshacer.`}
                    onConfirm={() => remove(deleting.id)}
                    onClose={() => setDeleting(null)}
                />
            )}
        </div>
    );
}

function EstudianteForm({ estudiante, onClose, onSave }: {
    estudiante: Estudiante | null;
    onClose: () => void;
    onSave: (data: EstudianteInput) => Promise<void>;
}) {
    const { bind, errors, submitting, handleSubmit } = useForm<EstudianteInput>(
        estudiante ? { dni: estudiante.dni, nombre: estudiante.nombre, apellido: estudiante.apellido, email: estudiante.email } : EMPTY,
        validatePersona,
        onSave
    );

    return (
        <Modal title={estudiante ? "Editar estudiante" : "Nuevo estudiante"} description="Todos los campos son obligatorios." onClose={onClose}>
            <form onSubmit={handleSubmit} className="form" noValidate>
                <div className="form__grid">
                    <TextField label="Nombre" placeholder="Hornet" autoComplete="off" {...bind("nombre")} />
                    <TextField label="Apellido" placeholder="Princesa" autoComplete="off" {...bind("apellido")} />
                    <TextField label="DNI" placeholder="12345678" inputMode="numeric" maxLength={8} hint="8 dígitos" {...bind("dni")} />
                    <TextField label="Email" type="email" placeholder="hornet@hallownest.dev" autoComplete="off" {...bind("email")} />
                </div>
                {errors.form && <p className="form__error" role="alert">{errors.form}</p>}
                <div className="modal__actions">
                    <button type="button" className="btn btn--ghost" onClick={onClose}>Cancelar</button>
                    <button type="submit" className="btn btn--primary" disabled={submitting}>
                        {submitting ? "Guardando…" : estudiante ? "Guardar cambios" : "Crear estudiante"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
