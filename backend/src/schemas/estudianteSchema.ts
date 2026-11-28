import Joi from 'joi';

export const estudianteSchema = Joi.object({
  dni: Joi.string()
    .pattern(/^[0-9]{8}$/)
    .required()
    .messages({
      'string.pattern.base': 'El DNI debe tener exactamente 8 dígitos numéricos',
      'string.empty': 'El DNI no puede estar vacío',
      'any.required': 'El DNI es obligatorio'
    }),

  nombre: Joi.string()
    .min(2)
    .max(50)
    .required()
    .trim()
    .messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede exceder 50 caracteres',
      'string.empty': 'El nombre no puede estar vacío',
      'any.required': 'El nombre es obligatorio'
    }),

  apellido: Joi.string()
    .min(2)
    .max(50)
    .required()
    .trim()
    .messages({
      'string.min': 'El apellido debe tener al menos 2 caracteres',
      'string.max': 'El apellido no puede exceder 50 caracteres',
      'string.empty': 'El apellido no puede estar vacío',
      'any.required': 'El apellido es obligatorio'
    }),

  email: Joi.string()
    .email()
    .required()
    .lowercase()
    .trim()
    .messages({
      'string.email': 'Debe ser un email válido',
      'string.empty': 'El email no puede estar vacío',
      'any.required': 'El email es obligatorio'
    })
});

// Schema para actualización (todos los campos opcionales)
export const estudianteUpdateSchema = Joi.object({
  dni: Joi.string()
    .pattern(/^[0-9]{8}$/)
    .optional()
    .messages({
      'string.pattern.base': 'El DNI debe tener exactamente 8 dígitos numéricos'
    }),

  nombre: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .trim()
    .messages({
      'string.min': 'El nombre debe tener al menos 2 caracteres',
      'string.max': 'El nombre no puede exceder 50 caracteres'
    }),

  apellido: Joi.string()
    .min(2)
    .max(50)
    .optional()
    .trim()
    .messages({
      'string.min': 'El apellido debe tener al menos 2 caracteres',
      'string.max': 'El apellido no puede exceder 50 caracteres'
    }),

  email: Joi.string()
    .email()
    .optional()
    .lowercase()
    .trim()
    .messages({
      'string.email': 'Debe ser un email válido'
    })
}).min(1); // Al menos un campo debe estar presente

