import type { ReactNode } from "react";
import { AlertTriangle, RefreshCw, Search, X } from "lucide-react";

export function PageHeader({ eyebrow, title, subtitle, actions }: {
    eyebrow?: string;
    title: string;
    subtitle?: ReactNode;
    actions?: ReactNode;
}) {
    return (
        <header className="page-header">
            <div>
                {eyebrow && <p className="eyebrow">{eyebrow}</p>}
                <h1 className="page-title">{title}</h1>
                {subtitle && <p className="page-subtitle">{subtitle}</p>}
            </div>
            {actions && <div className="page-header__actions">{actions}</div>}
        </header>
    );
}

export function SearchBox({ value, onChange, placeholder }: {
    value: string;
    onChange: (v: string) => void;
    placeholder: string;
}) {
    return (
        <div className="search">
            <Search size={16} className="search__icon" aria-hidden />
            <input
                type="search"
                className="input search__input"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                aria-label={placeholder}
            />
            {value && (
                <button className="icon-btn icon-btn--ghost search__clear" onClick={() => onChange("")} aria-label="Limpiar búsqueda">
                    <X size={14} />
                </button>
            )}
        </div>
    );
}

export function EmptyState({ image, title, text, action }: {
    image?: string;
    title: string;
    text?: string;
    action?: ReactNode;
}) {
    return (
        <div className="empty">
            {image && <img src={image} alt="" className="empty__img" />}
            <h3 className="empty__title">{title}</h3>
            {text && <p className="empty__text">{text}</p>}
            {action}
        </div>
    );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
    return (
        <div className="empty empty--error" role="alert">
            <AlertTriangle size={32} />
            <h3 className="empty__title">No pudimos cargar los datos</h3>
            <p className="empty__text">{message}</p>
            <button className="btn btn--ghost" onClick={onRetry}>
                <RefreshCw size={16} /> Reintentar
            </button>
        </div>
    );
}

export function TableSkeleton({ rows = 6 }: { rows?: number }) {
    return (
        <div className="table-card" aria-busy="true" aria-label="Cargando">
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="skeleton-row">
                    <span className="skeleton" style={{ width: "18%" }} />
                    <span className="skeleton" style={{ width: "32%" }} />
                    <span className="skeleton" style={{ width: "28%" }} />
                </div>
            ))}
        </div>
    );
}

/** Círculo con iniciales, color estable según el nombre. */
export function Initials({ name, size = 36 }: { name: string; size?: number }) {
    const initials = name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("");
    const hue = [...name].reduce((acc, c) => acc + c.charCodeAt(0), 0) % 360;
    return (
        <span
            className="initials"
            style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${hue} 35% 22%)`, color: `hsl(${hue} 70% 82%)` }}
            aria-hidden
        >
            {initials}
        </span>
    );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "accent" | "gold" | "warn" }) {
    return <span className={`badge badge--${tone}`}>{children}</span>;
}
