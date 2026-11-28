import { Router } from "express";
import { googleLogin, login, register } from "../controllers/authController";
import { cursosController, estudiantesController, profesoresController } from "../controllers/entityControllers";
import { getDashboardStats } from "../controllers/statsController";
import { getMe, updateAvatar, updateProfile } from "../controllers/usersController";
import { auth } from "../middlewares/authMiddleware";
import { adminOnly } from "../middlewares/roleMiddleware";
import { validate } from "../middlewares/validateMiddleware";
import { avatarSchema, googleSchema, loginSchema, profileSchema, registerSchema } from "../schemas/authSchema";
import { cursoSchema, cursoUpdateSchema } from "../schemas/cursoSchema";
import { estudianteSchema, estudianteUpdateSchema } from "../schemas/estudianteSchema";
import { profesorSchema, profesorUpdateSchema } from "../schemas/profesorSchema";
import { Schema } from "joi";

const router = Router();

// ---------- Salud ----------
router.get("/health", (_req, res) => res.json({ status: "ok", uptime: process.uptime() }));

// ---------- Autenticación ----------
router.post("/auth/register", validate(registerSchema), register);
router.post("/auth/login", validate(loginSchema), login);
router.post("/auth/google", validate(googleSchema), googleLogin);

// ---------- Usuario actual ----------
router.get("/users/me", auth, getMe);
router.put("/users/avatar", auth, validate(avatarSchema), updateAvatar);
router.put("/users/profile", auth, validate(profileSchema), updateProfile);

// ---------- Estadísticas ----------
router.get("/stats/dashboard", auth, getDashboardStats);

// ---------- CRUDs: lectura para usuarios autenticados, escritura solo admin ----------
type Crud = typeof estudiantesController;
const resource = (path: string, ctrl: Crud, create: Schema, update: Schema) => {
    router.get(`/${path}`, auth, ctrl.list);
    router.get(`/${path}/:id`, auth, ctrl.get);
    router.post(`/${path}`, auth, adminOnly, validate(create), ctrl.create);
    router.put(`/${path}/:id`, auth, adminOnly, validate(update), ctrl.update);
    router.delete(`/${path}/:id`, auth, adminOnly, ctrl.remove);
};

resource("estudiantes", estudiantesController, estudianteSchema, estudianteUpdateSchema);
resource("profesores", profesoresController, profesorSchema, profesorUpdateSchema);
resource("cursos", cursosController, cursoSchema, cursoUpdateSchema);

export default router;
