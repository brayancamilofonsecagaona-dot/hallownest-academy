import { NextFunction, Request, Response } from "express";
import { env } from "../config/env";

export class AppError extends Error {
    constructor(message: string, public statusCode = 400) {
        super(message);
    }
}

export const notFound = (_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: "Ruta no encontrada" });
};

export const errorHandler = (
    err: Error & { statusCode?: number; code?: string },
    _req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction
) => {
    if (err.statusCode) {
        return res.status(err.statusCode).json({ success: false, message: err.message });
    }

    // Violación de índice único en MySQL (p. ej. DNI o email repetido)
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ success: false, message: "Ya existe un registro con esos datos" });
    }

    console.error("💥 Error no controlado:", err);
    return res.status(500).json({
        success: false,
        message: "Error interno del servidor",
        ...(env.isProduction ? {} : { detail: err.message }),
    });
};
