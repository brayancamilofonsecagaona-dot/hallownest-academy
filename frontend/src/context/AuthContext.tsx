import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { SESSION_EXPIRED_EVENT, TOKEN_KEY } from "../api/client";
import { authApi, usersApi } from "../api/services";
import type { Session, User } from "../api/types";
import { getGoogleIdToken, signOutGoogle } from "../lib/firebase";

interface AuthContextValue {
    user: User | null;
    isAdmin: boolean;
    /** true mientras se valida el token guardado al abrir la app */
    initializing: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string) => Promise<void>;
    loginWithGoogle: () => Promise<void>;
    logout: () => void;
    updateProfile: (data: { nombre?: string; bio?: string }) => Promise<void>;
    updateAvatar: (avatar: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [initializing, setInitializing] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)));

    const startSession = useCallback(({ token, user }: Session) => {
        localStorage.setItem(TOKEN_KEY, token);
        setUser(user);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        void signOutGoogle();
    }, []);

    // Al abrir la app: si hay token, se valida contra la API y se obtiene el usuario actualizado
    useEffect(() => {
        if (!localStorage.getItem(TOKEN_KEY)) return;
        usersApi
            .me()
            .then(setUser)
            .catch(() => localStorage.removeItem(TOKEN_KEY))
            .finally(() => setInitializing(false));
    }, []);

    // Si la API responde 401 en cualquier petición, la sesión expiró
    useEffect(() => {
        window.addEventListener(SESSION_EXPIRED_EVENT, logout);
        return () => window.removeEventListener(SESSION_EXPIRED_EVENT, logout);
    }, [logout]);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isAdmin: user?.rol === "admin",
            initializing,
            logout,
            login: async (email, password) => startSession(await authApi.login(email, password)),
            register: async (name, email, password) => startSession(await authApi.register(name, email, password)),
            loginWithGoogle: async () => startSession(await authApi.google(await getGoogleIdToken())),
            updateProfile: async (data) => setUser(await usersApi.updateProfile(data)),
            updateAvatar: async (avatar) => setUser(await usersApi.updateAvatar(avatar)),
        }),
        [user, initializing, logout, startSession]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
    return ctx;
}
