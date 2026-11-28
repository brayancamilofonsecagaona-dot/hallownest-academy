import { NextFunction, Request, RequestHandler, Response } from "express";

/** Envuelve un controlador async para que cualquier error llegue al middleware de errores. */
export const asyncHandler =
    (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
    (req, res, next) => {
        fn(req, res, next).catch(next);
    };

/** Convierte el parámetro :id en número o lanza 400. */
export const parseId = (raw: string): number => {
    const id = Number(raw);
    if (!Number.isInteger(id) || id <= 0) {
        const err = new Error("Id inválido") as Error & { statusCode?: number };
        err.statusCode = 400;
        throw err;
    }
    return id;
};
