// validators/categoriasValidators.js
import { body, param } from 'express-validator';

export const crear = [
  body('nombre_categoria').trim().isLength({ min: 2, max: 60 }).withMessage('nombre 2-60'),
  body('tipo_categoria').isIn(['ingreso','gasto']).withMessage('tipo_categoria debe ser ingreso|gasto'),
  body('descripcion_categoria').optional().trim().isLength({ max: 150 })
];

export const actualizar = [
  param('id').isInt({ gt: 0 }).withMessage('id inválido'),
  body('nombre_categoria').optional().trim().isLength({ min: 2, max: 60 }),
  body('tipo_categoria').optional().isIn(['ingreso','gasto']),
  body('descripcion_categoria').optional().trim().isLength({ max: 150 })
];
