// validators/reportesValidators.js
import { query } from 'express-validator';

const TIPOS = ['ingreso','gasto'];

export const porCategoria = [
  query('desde').optional().isISO8601({ strict: true }).withMessage('desde YYYY-MM-DD'),
  query('hasta').optional().isISO8601({ strict: true }).withMessage('hasta YYYY-MM-DD'),
  query('tipo').optional().isIn(TIPOS).withMessage('tipo ingreso|gasto'),
  // desde <= hasta
  query('hasta').optional().custom((hasta, { req }) => {
    if (req.query.desde && hasta && (new Date(hasta) < new Date(req.query.desde))) {
      throw new Error('hasta debe ser >= desde');
    }
    return true;
  })
];

export const pdfResumen = [
  query('desde').optional().isISO8601({ strict: true }).withMessage('desde YYYY-MM-DD'),
  query('hasta').optional().isISO8601({ strict: true }).withMessage('hasta YYYY-MM-DD'),
  query('tipo').optional().isIn(TIPOS),
  query('as').optional().isIn(['base64']),
  query('hasta').optional().custom((hasta, { req }) => {
    if (req.query.desde && hasta && (new Date(hasta) < new Date(req.query.desde))) {
      throw new Error('hasta debe ser >= desde');
    }
    return true;
  })
];

export const resumenMensual = []; // sin filtros (tu endpoint no los usa)
export const saldosPorCuenta = []; // sin filtros
