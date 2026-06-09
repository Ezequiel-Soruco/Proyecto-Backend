// validators/authValidators.js
import { body } from 'express-validator';

export const registro = [
  body('nombres').trim().isLength({ min: 1, max: 80 }).withMessage('nombres requerido (1-80)'),
  body('apellidos').trim().isLength({ min: 1, max: 80 }).withMessage('apellidos requerido (1-80)'),
  body('correo').isEmail().withMessage('correo inválido').normalizeEmail(),
  body('usuario').trim().matches(/^[A-Za-z0-9_.-]{4,32}$/).withMessage('usuario 4-32 alfanumérico'),
  body('contrasena')
    .isLength({ min: 8 }).withMessage('mínimo 8')
    .matches(/[a-z]/).withMessage('requiere minúsculas')
    .matches(/[A-Z]/).withMessage('requiere mayúsculas')
    .matches(/\d/).withMessage('requiere números')
];

export const login = [
  body('usuario')
    .notEmpty().withMessage('usuario requerido')
    .trim()
    .isLength({ min: 1 }).withMessage('usuario no puede estar vacío'),
  body('contrasena')
    .notEmpty().withMessage('contrasena requerida')
    .isLength({ min: 1 }).withMessage('contrasena no puede estar vacía')
  // captchaToken es completamente opcional - no lo validamos para evitar errores
];
