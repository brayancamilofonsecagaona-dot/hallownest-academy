import { useMemo, useState } from "react";
import { Mail, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { profesoresApi } from "../api/services";
import type { Profesor, ProfesorInput } from "../api/types";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { DataTable, type Column } from "../components/DataTable";
import { TextField } from "../components/Field";
import { Modal } from "../components/Modal";
import { Badge, EmptyState, ErrorState, Initials, PageHeader, SearchBox, TableSkeleton } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useCrud } from "../lib/useCrud";
import { useForm } from "../lib/useForm";
import { validateProfesor } from "../lib/validation";

const EMPTY: ProfesorInput = { dni: "", nombre: "", apellido: "", email: "", profesion: "", telefono: "" };

export default function Profesores() {
    const { isAdmin } = useAuth();
    const { items, loading, error, reload, save, remove } = useCrud(profesoresApi, "Profesor");
    const [query, setQuery] = useState("");
    const [editing, setEditing] = useState<Profesor | "new" | null>(null);
    const [deleting, setDeleting] = useState<Profesor | null>(null);

    const rows = useMemo(
        () => items.filter((p) => `${p.nombre} ${p.apellido} ${p.email} ${p.profesion}`.toLowerCase().includes(query.toLowerCase())),
        [items, query]
    );

    const columns: Column<Profesor>[] = [
        {
            key: "nombre",
            header: "Profesor",
            sortValue: (p) => `${p.nombre} ${p.apellido}`,
            render: (p) => (
                <span className="cell-person">
                    <Initials name={`${p.nombre} ${p.apellido}`} />
                    <span>
                        <strong>{p.nombre} {p.apellido}</strong>
                        <small>DNI {p.dni}</small>
                    </span>
                </span>
            ),
        },
        { key: "profesion", header: "Profesión", sortValue: (p) => p.profesion, render: (p) => <Badge tone="gold">{p.profesion}</Badge> },
        {
            key: "contacto",
            header: "Contacto",
            className: "hide-sm",
            render: (p) => (
                <span className="cell-contact">
                    <a href={`mailto:${p.email}`} className="link"><Mail size={14} /> {p.email}</a>
                    <a href={`tel:${p.telefono}`} className="muted"><Phone size={14} /> {p.telefono}</a>
                </span>
            ),
        },
    ];

    return (
        <div className="page">
            <PageHeader
                eyebrow="Gestión"
                title="Profesores"
                subtitle={loading ? "Cargando…" : `${items.length} en el equipo docente`}
                actions={isAdmin && (
                    <button className="btn btn--primary" onClick={() => setEditing("new")}>
                        <Plus size={18} /> Nuevo profesor
                    </button>
                )}
            />

            <div className="toolbar">
                <SearchBox value={query} onChange={setQuery} placeholder="Buscar por nombre, email o profesión" />
            </div>

            {error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : loading ? (
                <TableSkeleton />
            ) : rows.length === 0 ? (
                <EmptyState
                    image="/avatars/garmond.webp"
                    title={query ? "Sin resultados" : "Todavía no hay profesores"}
                    text={query ? `Ningún profesor coincide con “${query}”.` : "Agrega el primer miembro del equipo docente."}
                    action={isAdmin && !query && (
                        <button className="btn btn--primary" onClick={() => setEditing("new")}><Plus size={18} /> Crear profesor</button>
                    )}
                />
            ) : (
                <DataTable
                    rows={rows}
                    columns={columns}
                    rowKey={(p) => p.id}
                    actions={isAdmin ? (p) => (
                        <>
                            <button className="icon-btn" onClick={() => setEditing(p)} aria-label={`Editar a ${p.nombre}`} title="Editar"><Pencil size={16} /></button>
                            <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(p)} aria-label={`Eliminar a ${p.nombre}`} title="Eliminar"><Trash2 size={16} /></button>
                        </>
                    ) : undefined}
                />
            )}

            {editing && (
                <ProfesorForm
                    profesor={editing === "new" ? null : editing}
                    onClose={() => setEditing(null)}
                    onSave={async (data) => {
                        await save(data, editing === "new" ? undefined : editing.id);
                        setEditing(null);
                    }}
                />
            )}

            {deleting && (
                <ConfirmDialog
                    title="Eliminar profesor"
                    message={`¿Seguro que quieres eliminar a ${deleting.nombre} ${deleting.apellido}? Sus cursos quedarán sin profesor asignado.`}
                    onConfirm={() => remove(deleting.id)}
                    onClose={() => setDeleting(null)}
                />
            )}
        </div>
    );
}

function ProfesorForm({ profesor, onClose, onSave }: {
    profesor: Profesor | null;
    onClose: () => void;
    onSave: (data: ProfesorInput) => Promise<void>;
}) {
    const { bind, errors, submitting, handleSubmit } = useForm<ProfesorInput>(
        profesor
            ? { dni: profesor.dni, nombre: profesor.nombre, apellido: profesor.apellido, email: profesor.email, profesion: profesor.profesion, telefono: profesor.telefono }
            : EMPTY,
        validateProfesor,
        onSave
    );

    return (
        <Modal title={profesor ? "Editar profesor" : "Nuevo profesor"} description="Todos los campos son obligatorios." onClose={onClose} size="lg">
            <form onSubmit={handleSubmit} className="form" noValidate>
                <div className="form__grid">
                    <TextField label="Nombre" placeholder="Quirrel" autoComplete="off" {...bind("nombre")} />
                    <TextField label="Apellido" placeholder="Errante" autoComplete="off" {...bind("apellido")} />
                    <TextField label="DNI" placeholder="12345678" inputMode="numeric" maxLength={8} hint="8 dígitos" {...bind("dni")} />
                    <TextField label="Teléfono" placeholder="3001234567" inputMode="tel" maxLength={15} hint="9 a 15 dígitos" {...bind("telefono")} />
                    <TextField label="Email" type="email" placeholder="quirrel@hallownest.dev" autoComplete="off" {...bind("email")} />
                    <TextField label="Profesión" placeholder="Historiador" autoComplete="off" {...bind("profesion")} />
                </div>
                {errors.form && <p className="form__error" role="alert">{errors.form}</p>}
                <div className="modal__actions">
                    <button type="button" className="btn btn--ghost" onClick={onClose}>Cancelar</button>
                    <button type="submit" className="btn btn--primary" disabled={submitting}>
                        {submitting ? "Guardando…" : profesor ? "Guardar cambios" : "Crear profesor"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
