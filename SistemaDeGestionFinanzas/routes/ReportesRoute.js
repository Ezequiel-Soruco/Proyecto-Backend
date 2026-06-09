import express from 'express';
import { getResumenMensual, getSaldosPorCuenta, getPorCategoria, getPdfResumen } from '../controller/ReportesController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/auth.js';
import { porCategoria as vCat, pdfResumen as vPdf } from '../validators/reportesValidators.js';

const Router = express.Router();

Router.use(requireAuth); // Todas las rutas requieren autenticación

Router.get('/resumen-mensual', getResumenMensual);
Router.get('/saldos-por-cuenta', getSaldosPorCuenta);
Router.get('/por-categoria', validate(vCat), getPorCategoria);
Router.get('/pdf/resumen',  validate(vPdf), getPdfResumen);

export default Router;
