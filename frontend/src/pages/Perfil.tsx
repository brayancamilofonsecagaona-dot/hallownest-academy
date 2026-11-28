import { useState } from "react";
import { Camera, Check, Pencil } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { TextAreaField, TextField } from "../components/Field";
import { Modal } from "../components/Modal";
import { Badge, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { AVATARS, avatarSrc } from "../lib/avatars";

const DEFAULT_BIO = "Un viajero explorando los misterios de Hallownest Academy.";

export default function Perfil() {
    const { user, isAdmin, updateProfile, updateAvatar } = useAuth();
    const toast = useToast();
    const [editing, setEditing] = useState(false);
    const [picking, setPicking] = useState(false);
    const [nombre, setNombre] = useState(user?.nombre ?? "");
    const [bio, setBio] = useState(user?.bio ?? "");
    const [saving, setSaving] = useState(false);

    if (!user) return null;

    const save = async () => {
        if (nombre.trim().length < 2) return toast.error("El nombre debe tener al menos 2 caracteres");
        setSaving(true);
        try {
            await updateProfile({ nombre: nombre.trim(), bio: bio.trim() });
            toast.success("Perfil actualizado");
            setEditing(false);
        } catch (err) {
            toast.error(getErrorMessage(err));
        } finally {
            setSaving(false);
        }
    };

    const pickAvatar = async (id: string) => {
        try {
            await updateAvatar(id);
            toast.success("Avatar actualizado");
            setPicking(false);
        } catch (err) {
            toast.error(getErrorMessage(err));
        }
    };

    return (
        <div className="page page--narrow">
            <PageHeader eyebrow="Cuenta" title="Mi perfil" />

            <section className="profile">
                <button className="profile__avatar" onClick={() => setPicking(true)} aria-label="Cambiar avatar">
                    <img src={avatarSrc(user.avatar)} alt="" />
                    <span className="profile__avatar-badge"><Camera size={16} /></span>
                </button>
                <div className="profile__info">
                    <h2 className="profile__name">{user.nombre}</h2>
                    <p className="muted">{user.email}</p>
                    <Badge tone={isAdmin ? "gold" : "neutral"}>{isAdmin ? "Administrador" : "Usuario de lectura"}</Badge>
                </div>
            </section>

            <section className="panel">
                <header className="panel__header">
                    <h2 className="panel__title">Diario del viajero</h2>
                    {!editing && (
                        <button className="btn btn--ghost btn--sm" onClick={() => setEditing(true)}>
                            <Pencil size={14} /> Editar
                        </button>
                    )}
                </header>
                {editing ? (
                    <div className="form panel__body">
                        <TextField label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={60} />
                        <TextAreaField label="Biografía" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} maxLength={280} hint={`${bio.length}/280`} placeholder={DEFAULT_BIO} />
                        <div className="modal__actions">
                            <button className="btn btn--ghost" onClick={() => { setEditing(false); setNombre(user.nombre); setBio(user.bio ?? ""); }}>Cancelar</button>
                            <button className="btn btn--primary" onClick={save} disabled={saving}>
                                <Check size={16} /> {saving ? "Guardando…" : "Guardar"}
                            </button>
                        </div>
                    </div>
                ) : (
                    <blockquote className="bio">{user.bio || DEFAULT_BIO}</blockquote>
                )}
            </section>

            <section className="panel">
                <header className="panel__header"><h2 className="panel__title">Permisos</h2></header>
                <p className="panel__body muted">
                    {isAdmin
                        ? "Puedes crear, editar y eliminar estudiantes, profesores y cursos."
                        : "Puedes consultar estudiantes, profesores y cursos. Solo un administrador puede modificarlos."}
                </p>
            </section>

            {picking && (
                <Modal title="Elige tu avatar" description="Tu avatar se muestra en el menú lateral." onClose={() => setPicking(false)} size="lg">
                    <div className="avatar-grid">
                        {AVATARS.map((a) => {
                            const active = a.id === (user.avatar ?? AVATARS[0].id);
                            return (
                                <button key={a.id} className={`avatar-option ${active ? "is-active" : ""}`} onClick={() => pickAvatar(a.id)} aria-pressed={active}>
                                    <img src={a.src} alt="" loading="lazy" />
                                    <span>{a.name}</span>
                                    {active && <Check size={14} className="avatar-option__check" />}
                                </button>
                            );
                        })}
                    </div>
                </Modal>
            )}
        </div>
    );
}
