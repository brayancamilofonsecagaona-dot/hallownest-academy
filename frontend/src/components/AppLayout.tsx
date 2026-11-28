import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BookOpen, GraduationCap, LayoutDashboard, LogOut, Menu, Users, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { avatarSrc } from "../lib/avatars";
import { Badge } from "./ui";

const NAV = [
    { to: "/dashboard", label: "Panel", icon: LayoutDashboard },
    { to: "/estudiantes", label: "Estudiantes", icon: GraduationCap },
    { to: "/profesores", label: "Profesores", icon: Users },
    { to: "/cursos", label: "Cursos", icon: BookOpen },
];

export function AppLayout() {
    const { user, isAdmin, logout } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    // Cierra el menú móvil al navegar
    const close = () => setOpen(false);

    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="shell">
            <a href="#main" className="skip-link">Saltar al contenido</a>

            <header className="topbar">
                <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Abrir menú">
                    <Menu size={20} />
                </button>
                <span className="brand brand--sm">Hallownest</span>
                <span style={{ width: 40 }} />
            </header>

            {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} />}

            <aside className={`sidebar ${open ? "sidebar--open" : ""}`} aria-label="Navegación principal">
                <div className="sidebar__top">
                    <NavLink to="/dashboard" className="brand" onClick={close}>
                        <span className="brand__mark" aria-hidden>✦</span>
                        <span>
                            Hallownest
                            <small>Academy</small>
                        </span>
                    </NavLink>
                    <button className="icon-btn icon-btn--ghost sidebar__close" onClick={() => setOpen(false)} aria-label="Cerrar menú">
                        <X size={18} />
                    </button>
                </div>

                <nav className="nav">
                    {NAV.map(({ to, label, icon: Icon }) => (
                        <NavLink key={to} to={to} onClick={close} className={({ isActive }) => `nav__item ${isActive ? "nav__item--active" : ""}`}>
                            <Icon size={18} aria-hidden />
                            {label}
                        </NavLink>
                    ))}
                </nav>

                <div className="sidebar__footer">
                    <NavLink to="/perfil" onClick={close} className={({ isActive }) => `user-card ${isActive ? "user-card--active" : ""}`}>
                        <img src={avatarSrc(user?.avatar)} alt="" className="user-card__avatar" />
                        <span className="user-card__meta">
                            <span className="user-card__name">{user?.nombre}</span>
                            <Badge tone={isAdmin ? "gold" : "neutral"}>{isAdmin ? "Administrador" : "Lectura"}</Badge>
                        </span>
                    </NavLink>
                    <button className="btn btn--ghost btn--block" onClick={handleLogout}>
                        <LogOut size={16} /> Cerrar sesión
                    </button>
                </div>
            </aside>

            <main id="main" className="main">
                <Outlet />
            </main>
        </div>
    );
}
