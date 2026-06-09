// validators/cuentasValidators.js
import { body, param } from 'express-validator';

const MONEDAS = ['BOB', 'USD'];

export const crear = [
  body('nombre_cuenta').trim().isLength({ min: 2, max: 60 }).withMessage('nombre 2-60'),
  body('codigo_moneda').isIn(MONEDAS).withMessage(`codigo_moneda en ${MONEDAS.join('|')}`),
  body('saldo_inicial_cuenta').isFloat({ min: 0 }).withMessage('saldo_inicial >= 0').toFloat(),
  body('descripcion_cuenta').optional().trim().isLength({ max: 150 }),
  body('estado_cuenta').optional().isIn(['activa','inactiva'])
];

export const actualizar = [
  param('id').isInt({ gt: 0 }).withMessage('id inválido'),
  body('nombre_cuenta').optional().trim().isLength({ min: 2, max: 60 }),
  body('codigo_moneda').optional().isIn(MONEDAS),
  body('saldo_inicial_cuenta').optional().isFloat({ min: 0 }).toFloat(),
  body('descripcion_cuenta').optional().trim().isLength({ max: 150 }),
  body('estado_cuenta').optional().isIn(['activa','inactiva'])
];

export const transferir = [
  body('id_cuenta_origen')
    .isInt({ gt: 0 }).withMessage('id_cuenta_origen debe ser un entero > 0'),
  body('id_cuenta_destino')
    .isInt({ gt: 0 }).withMessage('id_cuenta_destino debe ser un entero > 0'),
  body('monto')
    .isFloat({ gt: 0 }).withMessage('monto debe ser un número > 0'),

  body('id_categoria_origen')
    .isInt({ gt: 0 }).withMessage('id_categoria_origen debe ser un entero > 0'),
  body('id_categoria_destino')
    .isInt({ gt: 0 }).withMessage('id_categoria_destino debe ser un entero > 0'),

  // id_usuario_registro se obtiene del token JWT, no del body

  body('fecha')
    .optional()
    .isISO8601().withMessage('fecha debe ser YYYY-MM-DD'),
  body('descripcion')
    .optional()
    .isString().isLength({ max: 255 }).withMessage('descripcion muy larga')
];