import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, GraduationCap, TriangleAlert, Users } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { statsApi } from "../api/services";
import type { DashboardStats } from "../api/types";
import { ErrorState, Initials, PageHeader } from "../components/ui";
import { useAuth } from "../context/AuthContext";

const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
};

export default function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(
        () =>
            statsApi
                .dashboard()
                .then((data) => {
                    setStats(data);
                    setError(null);
                })
                .catch((err) => setError(getErrorMessage(err))),
        []
    );

    useEffect(() => {
        void load();
    }, [load]);

    const retry = () => {
        setError(null);
        void load();
    };

    const cards = [
        { label: "Estudiantes", value: stats?.estudiantes, icon: GraduationCap, to: "/estudiantes", tone: "crimson" },
        { label: "Profesores", value: stats?.profesores, icon: Users, to: "/profesores", tone: "gold" },
        { label: "Cursos", value: stats?.cursos, icon: BookOpen, to: "/cursos", tone: "bone" },
    ] as const;

    const maxCarga = Math.max(1, ...(stats?.cargaDocente.map((p) => p.cursos) ?? [1]));

    return (
        <div className="page">
            <PageHeader
                eyebrow={new Date().toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
                title={`${greeting()}, ${user?.nombre ?? "viajero"}`}
                subtitle="Este es el estado de la academia hoy."
            />

            {error ? (
                <ErrorState message={error} onRetry={retry} />
            ) : (
                <>
                    <section className="stat-grid" aria-label="Resumen">
                        {cards.map(({ label, value, icon: Icon, to, tone }) => (
                            <Link key={label} to={to} className={`stat stat--${tone}`}>
                                <span className="stat__icon"><Icon size={20} /></span>
                                <span className="stat__label">{label}</span>
                                {value === undefined ? (
                                    <span className="skeleton skeleton--number" />
                                ) : (
                                    <span className="stat__value">{value}</span>
                                )}
                                <span className="stat__link">Ver todos <ArrowRight size={14} /></span>
                            </Link>
                        ))}
                    </section>

                    {stats && stats.cursosSinProfesor > 0 && (
                        <Link to="/cursos" className="callout">
                            <TriangleAlert size={18} />
                            <span>
                                Hay <strong>{stats.cursosSinProfesor}</strong>{" "}
                                {stats.cursosSinProfesor === 1 ? "curso sin profesor asignado" : "cursos sin profesor asignado"}.
                            </span>
                            <ArrowRight size={16} className="callout__arrow" />
                        </Link>
                    )}

                    <div className="dash-grid">
                        <section className="panel">
                            <header className="panel__header">
                                <h2 className="panel__title">Estudiantes recientes</h2>
                                <Link to="/estudiantes" className="link">Ver todos</Link>
                            </header>
                            {!stats ? (
                                <div className="panel__body">{[0, 1, 2].map((i) => <span key={i} className="skeleton skeleton--line" />)}</div>
                            ) : stats.estudiantesRecientes.length === 0 ? (
                                <p className="panel__empty">Aún no hay estudiantes registrados.</p>
                            ) : (
                                <ul className="list">
                                    {stats.estudiantesRecientes.map((e) => (
                                        <li key={e.id} className="list__item">
                                            <Initials name={`${e.nombre} ${e.apellido}`} />
                                            <span className="list__text">
                                                <strong>{e.nombre} {e.apellido}</strong>
                                                <small>{e.email}</small>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>

                        <section className="panel">
                            <header className="panel__header">
                                <h2 className="panel__title">Carga docente</h2>
                                <Link to="/profesores" className="link">Profesores</Link>
                            </header>
                            {!stats ? (
                                <div className="panel__body">{[0, 1, 2].map((i) => <span key={i} className="skeleton skeleton--line" />)}</div>
                            ) : stats.cargaDocente.length === 0 ? (
                                <p className="panel__empty">Aún no hay profesores registrados.</p>
                            ) : (
                                <ul className="bars">
                                    {stats.cargaDocente.map((p) => (
                                        <li key={p.id} className="bars__row">
                                            <span className="bars__label">{p.nombre} {p.apellido}</span>
                                            <span className="bars__track">
                                                <span className="bars__fill" style={{ width: `${(p.cursos / maxCarga) * 100}%` }} />
                                            </span>
                                            <span className="bars__value">{p.cursos}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </div>

                    <section className="quick" aria-label="Accesos rápidos">
                        {[
                            { to: "/estudiantes", img: "/avatars/sherma.webp", title: "Estudiantes", text: "Registra y busca alumnos" },
                            { to: "/profesores", img: "/avatars/garmond.webp", title: "Profesores", text: "Gestiona el equipo docente" },
                            { to: "/cursos", img: "/avatars/shakra.webp", title: "Cursos", text: "Crea cursos y asigna profesores" },
                        ].map((q) => (
                            <Link key={q.to} to={q.to} className="quick__card">
                                <span className="quick__img"><img src={q.img} alt="" loading="lazy" /></span>
                                <span>
                                    <strong>{q.title}</strong>
                                    <small>{q.text}</small>
                                </span>
                                <ArrowRight size={18} className="quick__arrow" />
                            </Link>
                        ))}
                    </section>
                </>
            )}
        </div>
    );
}
