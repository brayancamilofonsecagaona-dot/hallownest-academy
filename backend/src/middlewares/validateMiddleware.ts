import { NextFunction, Request, Response } from "express";
import { Schema } from "joi";

/** Valida req.body con un schema de Joi y lo reemplaza por el valor limpio. */
export const validate = (schema: Schema) => (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, {
        abortEarly: false,
        stripUnknown: true,
        convert: true,
    });

    if (error) {
        return res.status(400).json({
            success: false,
            message: error.details[0]?.message ?? "Errores de validación",
            errors: error.details.map((d) => ({ field: String(d.path[0]), message: d.message })),
        });
    }

    req.body = value;
    next();
};
