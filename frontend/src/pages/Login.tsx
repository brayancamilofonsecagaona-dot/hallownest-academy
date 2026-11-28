import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LogIn, Sparkles, UserPlus } from "lucide-react";
import { getErrorMessage } from "../api/client";
import { TextField } from "../components/Field";
import { useAuth } from "../context/AuthContext";
import { isGoogleEnabled } from "../lib/firebase";
import { isValidEmail } from "../lib/validation";

type Mode = "login" | "register";

const DEMO = { email: "admin@hallownest.dev", password: "admin123" };

export default function Login() {
    const { login, register, loginWithGoogle } = useAuth();
    const navigate = useNavigate();
    const from = (useLocation().state as { from?: string } | null)?.from ?? "/dashboard";

    const [mode, setMode] = useState<Mode>("login");
    const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const [videoReady, setVideoReady] = useState(false);

    const set = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm((f) => ({ ...f, [field]: e.target.value }));
        setError("");
    };

    const switchMode = (next: Mode) => {
        setMode(next);
        setError("");
    };

    const run = async (action: () => Promise<void>) => {
        setBusy(true);
        setError("");
        try {
            await action();
            navigate(from, { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setBusy(false);
        }
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        if (!isValidEmail(form.email)) return setError("Ingresa un email válido");
        if (mode === "login") {
            if (!form.password) return setError("Ingresa tu contraseña");
            return run(() => login(form.email, form.password));
        }
        if (form.name.trim().length < 2) return setError("Tu nombre debe tener al menos 2 caracteres");
        if (form.password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres");
        if (form.password !== form.confirm) return setError("Las contraseñas no coinciden");
        return run(() => register(form.name.trim(), form.email, form.password));
    };

    return (
        <div className="login">
            <div className="login__media" aria-hidden>
                <img src="/images/login-poster.jpg" alt="" className="login__poster" />
                <video
                    className={`login__video ${videoReady ? "is-ready" : ""}`}
                    src="/video/login-bg.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    onCanPlay={() => setVideoReady(true)}
                />
                <div className="login__veil" />
            </div>

            <section className="login__intro">
                <p className="eyebrow">Sistema de gestión académica</p>
                <h1 className="login__title">Hallownest<br />Academy</h1>
                <p className="login__lead">
                    Administra estudiantes, profesores y cursos desde un solo lugar. Un proyecto full‑stack
                    con React, TypeScript, Express y MySQL, inspirado en el universo de Hollow Knight.
                </p>
            </section>

            <section className="login__card" aria-labelledby="login-heading">
                <div className="tabs" role="tablist" aria-label="Acceso">
                    <button role="tab" aria-selected={mode === "login"} className={`tabs__tab ${mode === "login" ? "is-active" : ""}`} onClick={() => switchMode("login")}>
                        Iniciar sesión
                    </button>
                    <button role="tab" aria-selected={mode === "register"} className={`tabs__tab ${mode === "register" ? "is-active" : ""}`} onClick={() => switchMode("register")}>
                        Crear cuenta
                    </button>
                </div>

                <h2 id="login-heading" className="login__heading">
                    {mode === "login" ? "Bienvenido de vuelta, viajero" : "Únete a la academia"}
                </h2>

                <form onSubmit={submit} className="form" noValidate>
                    {mode === "register" && (
                        <TextField label="Nombre" value={form.name} onChange={set("name")} autoComplete="name" placeholder="Hornet" disabled={busy} />
                    )}
                    <TextField label="Email" type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="tu@email.com" disabled={busy} />

                    <div className="password-wrap">
                        <TextField
                            label="Contraseña"
                            type={showPassword ? "text" : "password"}
                            value={form.password}
                            onChange={set("password")}
                            autoComplete={mode === "login" ? "current-password" : "new-password"}
                            placeholder={mode === "register" ? "Mínimo 6 caracteres" : "••••••••"}
                            disabled={busy}
                        />
                        <button type="button" className="icon-btn icon-btn--ghost password-wrap__toggle" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                    </div>

                    {mode === "register" && (
                        <TextField label="Confirmar contraseña" type={showPassword ? "text" : "password"} value={form.confirm} onChange={set("confirm")} autoComplete="new-password" disabled={busy} />
                    )}

                    {error && <p className="form__error" role="alert">{error}</p>}

                    <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
                        {mode === "login" ? <LogIn size={18} /> : <UserPlus size={18} />}
                        {busy ? "Un momento…" : mode === "login" ? "Entrar" : "Crear cuenta"}
                    </button>
                </form>

                {mode === "login" && (
                    <button
                        type="button"
                        className="btn btn--ghost btn--block"
                        disabled={busy}
                        onClick={() => {
                            setForm((f) => ({ ...f, ...DEMO }));
                            void run(() => login(DEMO.email, DEMO.password));
                        }}
                    >
                        <Sparkles size={16} /> Entrar con la cuenta demo
                    </button>
                )}

                {isGoogleEnabled && (
                    <>
                        <div className="divider"><span>o</span></div>
                        <button type="button" className="btn btn--light btn--block" disabled={busy} onClick={() => run(loginWithGoogle)}>
                            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Continuar con Google
                        </button>
                    </>
                )}
            </section>
        </div>
    );
}
