import Joi from "joi";

const fields = {
    nombre: Joi.string().trim().min(3).max(80).messages({
        "string.min": "El nombre debe tener al menos 3 caracteres",
        "string.max": "El nombre no puede exceder 80 caracteres",
        "string.empty": "El nombre es obligatorio",
        "any.required": "El nombre es obligatorio",
    }),
    descripcion: Joi.string().trim().min(5).max(500).messages({
        "string.min": "La descripción debe tener al menos 5 caracteres",
        "string.max": "La descripción no puede exceder 500 caracteres",
        "string.empty": "La descripción es obligatoria",
        "any.required": "La descripción es obligatoria",
    }),
    profesor_id: Joi.number().integer().positive().allow(null),
};

export const cursoSchema = Joi.object({
    nombre: fields.nombre.required(),
    descripcion: fields.descripcion.required(),
    profesor_id: fields.profesor_id.optional(),
});

export const cursoUpdateSchema = Joi.object(fields).min(1);
