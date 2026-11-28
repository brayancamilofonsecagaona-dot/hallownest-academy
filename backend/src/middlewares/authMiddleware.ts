import { NextFunction, Request, Response } from "express";
import { verifyToken, JwtPayload } from "../config/jwt";

export interface AuthRequest extends Request {
    user?: JwtPayload;
}

export const auth = (req: Request, res: Response, next: NextFunction) => {
    const [scheme, token] = req.header("Authorization")?.split(" ") ?? [];

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ success: false, message: "Acceso denegado: falta el token" });
    }

    try {
        (req as AuthRequest).user = verifyToken(token);
        next();
    } catch {
        res.status(401).json({ success: false, message: "Sesión expirada o token inválido" });
    }
};
