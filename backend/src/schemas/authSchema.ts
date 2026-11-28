import Joi from "joi";

const email = Joi.string().trim().lowercase().email().required().messages({
    "string.email": "Email inválido",
    "any.required": "El email es obligatorio",
    "string.empty": "El email es obligatorio",
});

export const registerSchema = Joi.object({
    name: Joi.string().trim().min(2).max(60).required().messages({
        "string.min": "El nombre debe tener al menos 2 caracteres",
        "any.required": "El nombre es obligatorio",
        "string.empty": "El nombre es obligatorio",
    }),
    email,
    password: Joi.string().min(6).max(128).required().messages({
        "string.min": "La contraseña debe tener al menos 6 caracteres",
        "any.required": "La contraseña es obligatoria",
        "string.empty": "La contraseña es obligatoria",
    }),
});

export const loginSchema = Joi.object({
    email,
    password: Joi.string().required().messages({
        "any.required": "La contraseña es obligatoria",
        "string.empty": "La contraseña es obligatoria",
    }),
});

export const googleSchema = Joi.object({
    idToken: Joi.string().required(),
});

export const profileSchema = Joi.object({
    nombre: Joi.string().trim().min(2).max(60),
    bio: Joi.string().trim().allow("").max(280),
}).min(1);

export const avatarSchema = Joi.object({
    avatar: Joi.string().trim().max(500).required(),
});
