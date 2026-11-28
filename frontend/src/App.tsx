import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/AppLayout";
import { FullScreenLoader, GuestRoute, ProtectedRoute } from "./components/ProtectedRoute";

// Cada página se carga bajo demanda (code splitting)
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Estudiantes = lazy(() => import("./pages/Estudiantes"));
const Profesores = lazy(() => import("./pages/Profesores"));
const Cursos = lazy(() => import("./pages/Cursos"));
const Perfil = lazy(() => import("./pages/Perfil"));
const NotFound = lazy(() => import("./pages/NotFound"));

export default function App() {
    return (
        <Suspense fallback={<FullScreenLoader />}>
            <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />

                <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/estudiantes" element={<Estudiantes />} />
                    <Route path="/profesores" element={<Profesores />} />
                    <Route path="/cursos" element={<Cursos />} />
                    <Route path="/perfil" element={<Perfil />} />
                </Route>

                <Route path="*" element={<NotFound />} />
            </Routes>
        </Suspense>
    );
}
