import bcrypt from "bcryptjs";
import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { AppDataSource } from "../db/conexion";
import { env } from "../config/env";
import { signToken } from "../config/jwt";
import { AppError } from "../middlewares/errorHandler";
import { toPublicUser, Usuario } from "../models/usuarioModel";
import { asyncHandler } from "../utils/asyncHandler";

const users = () => AppDataSource.getRepository(Usuario);

const session = (user: Usuario) => ({
    token: signToken({ id: user.id, role: user.role }),
    user: toPublicUser(user),
});

export const register = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body as { name: string; email: string; password: string };

    if (await users().findOneBy({ email })) {
        throw new AppError("Ya existe una cuenta con ese email", 409);
    }

    const user = await users().save(
        users().create({ nombre: name, email, password: await bcrypt.hash(password, 10) })
    );

    res.status(201).json(session(user));
});

export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body as { email: string; password: string };

    const user = await users()
        .createQueryBuilder("u")
        .addSelect("u.password")
        .where("u.email = :email", { email })
        .getOne();

    // Mismo mensaje para email o contraseña incorrectos: no revela qué cuentas existen
    if (!user?.password || !(await bcrypt.compare(password, user.password))) {
        throw new AppError("Email o contraseña incorrectos", 401);
    }

    res.json(session(user));
});

/**
 * Login con Google: el frontend envía el ID token de Firebase, el backend lo verifica
 * con las claves públicas de Google y devuelve un JWT propio de la API.
 */
export const googleLogin = asyncHandler(async (req, res) => {
    if (!env.firebaseProjectId) {
        throw new AppError("El login con Google no está configurado en el servidor", 501);
    }
    if (!getApps().length) {
        initializeApp({ projectId: env.firebaseProjectId });
    }

    let decoded;
    try {
        decoded = await getAuth().verifyIdToken(String(req.body.idToken));
    } catch {
        throw new AppError("Token de Google inválido", 401);
    }
    if (!decoded.email) throw new AppError("La cuenta de Google no tiene email", 400);

    let user =
        (await users().findOneBy({ googleUid: decoded.uid })) ??
        (await users().findOneBy({ email: decoded.email }));

    if (!user) {
        user = users().create({
            email: decoded.email,
            nombre: decoded.name ?? decoded.email.split("@")[0],
        });
    }
    user.googleUid = decoded.uid;
    user = await users().save(user);

    res.json(session(user));
});
