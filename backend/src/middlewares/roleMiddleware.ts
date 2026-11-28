import { NextFunction, Request, Response } from "express";
import { AuthRequest } from "./authMiddleware";

export const checkRole = (roles: string[]) => (req: Request, res: Response, next: NextFunction) => {
    const user = (req as AuthRequest).user;
    if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ success: false, message: "No tienes permisos para esta acción" });
    }
    next();
};

export const adminOnly = checkRole(["admin"]);
