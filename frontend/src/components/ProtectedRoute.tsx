import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function FullScreenLoader() {
    return (
        <div className="fullscreen-loader" aria-busy="true" aria-label="Cargando">
            <span className="spinner" />
        </div>
    );
}

export function ProtectedRoute({ children }: { children: ReactNode }) {
    const { user, initializing } = useAuth();
    const location = useLocation();

    if (initializing) return <FullScreenLoader />;
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    return <>{children}</>;
}

/** Evita que un usuario con sesión vuelva a ver el login. */
export function GuestRoute({ children }: { children: ReactNode }) {
    const { user, initializing } = useAuth();
    if (initializing) return <FullScreenLoader />;
    if (user) return <Navigate to="/dashboard" replace />;
    return <>{children}</>;
}
