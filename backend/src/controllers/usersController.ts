import { Request } from "express";
import { AppDataSource } from "../db/conexion";
import { AppError } from "../middlewares/errorHandler";
import { AuthRequest } from "../middlewares/authMiddleware";
import { toPublicUser, Usuario } from "../models/usuarioModel";
import { asyncHandler } from "../utils/asyncHandler";

const users = () => AppDataSource.getRepository(Usuario);

const currentUser = async (req: Request) => {
    const id = (req as AuthRequest).user?.id;
    const user = id ? await users().findOneBy({ id }) : null;
    if (!user) throw new AppError("Usuario no encontrado", 404);
    return user;
};

export const getMe = asyncHandler(async (req, res) => {
    res.json(toPublicUser(await currentUser(req)));
});

export const updateAvatar = asyncHandler(async (req, res) => {
    const user = await currentUser(req);
    user.avatar = req.body.avatar;
    res.json(toPublicUser(await users().save(user)));
});

export const updateProfile = asyncHandler(async (req, res) => {
    const user = await currentUser(req);
    if (req.body.nombre !== undefined) user.nombre = req.body.nombre;
    if (req.body.bio !== undefined) user.bio = req.body.bio;
    res.json(toPublicUser(await users().save(user)));
});
