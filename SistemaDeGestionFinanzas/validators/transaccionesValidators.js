// validators/transaccionesValidators.js
import { body, param } from 'express-validator';

const TIPOS = ['ingreso','gasto'];

export const crear = [
  body('id_cuenta').isInt({ gt: 0 }).withMessage('id_cuenta inválido'),
  body('tipo_transaccion').isIn(TIPOS).withMessage('tipo_transaccion ingreso|gasto'),
  body('monto_transaccion').isFloat({ gt: 0 }).withMessage('monto > 0').toFloat(),
  body('fecha_transaccion').isISO8601({ strict: true }).withMessage('fecha YYYY-MM-DD'),
  body('id_categoria').optional().isInt({ gt: 0 }),
  body('descripcion_transaccion').optional().trim().isLength({ max: 180 })
];

export const actualizar = [
  param('id').isInt({ gt: 0 }).withMessage('id inválido'),
  body('id_cuenta').optional().isInt({ gt: 0 }),
  body('tipo_transaccion').optional().isIn(TIPOS),
  body('monto_transaccion').optional().isFloat({ gt: 0 }).toFloat(),
  body('fecha_transaccion').optional().isISO8601({ strict: true }),
  body('id_categoria').optional().isInt({ gt: 0 }),
  body('descripcion_transaccion').optional().trim().isLength({ max: 180 })
];
