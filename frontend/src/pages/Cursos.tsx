import { useEffect, useMemo, useState } from "react";
import { BookOpen, Pencil, Plus, Trash2, UserRound, UserX } from "lucide-react";
import { cursosApi, profesoresApi } from "../api/services";
import type { Curso, CursoInput, Profesor } from "../api/types";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { SelectField, TextAreaField, TextField } from "../components/Field";
import { Modal } from "../components/Modal";
import { EmptyState, ErrorState, PageHeader, SearchBox } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useCrud } from "../lib/useCrud";
import { useForm } from "../lib/useForm";
import { validateCurso } from "../lib/validation";

type Filter = "todos" | "asignados" | "sin-profesor";

export default function Cursos() {
    const { isAdmin } = useAuth();
    const { items, loading, error, reload, save, remove } = useCrud(cursosApi, "Curso");
    const [profesores, setProfesores] = useState<Profesor[]>([]);
    const [query, setQuery] = useState("");
    const [filter, setFilter] = useState<Filter>("todos");
    const [editing, setEditing] = useState<Curso | "new" | null>(null);
    const [deleting, setDeleting] = useState<Curso | null>(null);

    useEffect(() => {
        profesoresApi.list().then(setProfesores).catch(() => setProfesores([]));
    }, []);

    const rows = useMemo(
        () =>
            items
                .filter((c) => (filter === "todos" ? true : filter === "asignados" ? c.profesor_id : !c.profesor_id))
                .filter((c) => `${c.nombre} ${c.descripcion} ${c.profesor?.nombre ?? ""}`.toLowerCase().includes(query.toLowerCase())),
        [items, filter, query]
    );

    const sinProfesor = items.filter((c) => !c.profesor_id).length;

    return (
        <div className="page">
            <PageHeader
                eyebrow="Gestión"
                title="Cursos"
                subtitle={loading ? "Cargando…" : `${items.length} cursos · ${sinProfesor} sin profesor`}
                actions={isAdmin && (
                    <button className="btn btn--primary" onClick={() => setEditing("new")}>
                        <Plus size={18} /> Nuevo curso
                    </button>
                )}
            />

            <div className="toolbar">
                <SearchBox value={query} onChange={setQuery} placeholder="Buscar curso o profesor" />
                <div className="chips" role="group" aria-label="Filtrar cursos">
                    {([["todos", "Todos"], ["asignados", "Con profesor"], ["sin-profesor", "Sin profesor"]] as const).map(([value, label]) => (
                        <button key={value} className={`chip ${filter === value ? "chip--active" : ""}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {error ? (
                <ErrorState message={error} onRetry={reload} />
            ) : loading ? (
                <div className="course-grid">{[0, 1, 2, 3].map((i) => <div key={i} className="course course--skeleton"><span className="skeleton skeleton--line" /><span className="skeleton skeleton--line" /></div>)}</div>
            ) : rows.length === 0 ? (
                <EmptyState
                    image="/avatars/shakra.webp"
                    title={query || filter !== "todos" ? "Sin resultados" : "Todavía no hay cursos"}
                    text={query || filter !== "todos" ? "Prueba con otra búsqueda o filtro." : "Crea el primer curso y asígnale un profesor."}
                    action={isAdmin && !query && filter === "todos" && (
                        <button className="btn btn--primary" onClick={() => setEditing("new")}><Plus size={18} /> Crear curso</button>
                    )}
                />
            ) : (
                <div className="course-grid">
                    {rows.map((c) => (
                        <article key={c.id} className="course">
                            <div className="course__icon"><BookOpen size={20} /></div>
                            <h3 className="course__title">{c.nombre}</h3>
                            <p className="course__desc">{c.descripcion}</p>
                            <footer className="course__footer">
                                {c.profesor ? (
                                    <span className="course__teacher"><UserRound size={15} /> {c.profesor.nombre} {c.profesor.apellido}</span>
                                ) : (
                                    <span className="course__teacher course__teacher--none"><UserX size={15} /> Sin profesor</span>
                                )}
                                {isAdmin && (
                                    <span className="course__actions">
                                        <button className="icon-btn" onClick={() => setEditing(c)} aria-label={`Editar ${c.nombre}`} title="Editar"><Pencil size={16} /></button>
                                        <button className="icon-btn icon-btn--danger" onClick={() => setDeleting(c)} aria-label={`Eliminar ${c.nombre}`} title="Eliminar"><Trash2 size={16} /></button>
                                    </span>
                                )}
                            </footer>
                        </article>
                    ))}
                </div>
            )}

            {editing && (
                <CursoForm
                    curso={editing === "new" ? null : editing}
                    profesores={profesores}
                    onClose={() => setEditing(null)}
                    onSave={async (data) => {
                        await save(data, editing === "new" ? undefined : editing.id);
                        setEditing(null);
                    }}
                />
            )}

            {deleting && (
                <ConfirmDialog
                    title="Eliminar curso"
                    message={`¿Seguro que quieres eliminar “${deleting.nombre}”?`}
                    onConfirm={() => remove(deleting.id)}
                    onClose={() => setDeleting(null)}
                />
            )}
        </div>
    );
}

function CursoForm({ curso, profesores, onClose, onSave }: {
    curso: Curso | null;
    profesores: Profesor[];
    onClose: () => void;
    onSave: (data: CursoInput) => Promise<void>;
}) {
    const { bind, errors, submitting, handleSubmit } = useForm(
        {
            nombre: curso?.nombre ?? "",
            descripcion: curso?.descripcion ?? "",
            profesor_id: curso?.profesor_id ? String(curso.profesor_id) : "",
        },
        validateCurso,
        (v) => onSave({ nombre: v.nombre.trim(), descripcion: v.descripcion.trim(), profesor_id: v.profesor_id ? Number(v.profesor_id) : null })
    );

    return (
        <Modal title={curso ? "Editar curso" : "Nuevo curso"} onClose={onClose}>
            <form onSubmit={handleSubmit} className="form" noValidate>
                <TextField label="Nombre del curso" placeholder="Artes del Aguijón" autoComplete="off" {...bind("nombre")} />
                <TextAreaField label="Descripción" placeholder="¿Qué aprenderán los estudiantes?" rows={4} {...bind("descripcion")} />
                <SelectField label="Profesor" hint={profesores.length ? undefined : "Primero registra un profesor"} {...bind("profesor_id")}>
                    <option value="">Sin asignar</option>
                    {profesores.map((p) => (
                        <option key={p.id} value={p.id}>{p.nombre} {p.apellido} — {p.profesion}</option>
                    ))}
                </SelectField>
                {errors.form && <p className="form__error" role="alert">{errors.form}</p>}
                <div className="modal__actions">
                    <button type="button" className="btn btn--ghost" onClick={onClose}>Cancelar</button>
                    <button type="submit" className="btn btn--primary" disabled={submitting}>
                        {submitting ? "Guardando…" : curso ? "Guardar cambios" : "Crear curso"}
                    </button>
                </div>
            </form>
        </Modal>
    );
}
