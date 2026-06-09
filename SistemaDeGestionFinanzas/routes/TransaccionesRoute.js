import express from 'express';
import {crearTransaccion, listarTransacciones, obtenerTransaccionPorId, actualizarTransaccion, eliminarTransaccion, subirComprobante} from '../controller/TransaccionesController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/auth.js';
import { crear as vCrear, actualizar as vActualizar } from '../validators/transaccionesValidators.js';
import { uploadComprobante } from '../middlewares/upload.js'; // 👈 NUEVO

const Router = express.Router();

Router.use(requireAuth); // Todas las rutas requieren autenticación

Router.post('/',    validate(vCrear),      crearTransaccion);
Router.get('/',     listarTransacciones);
Router.get('/:id',  obtenerTransaccionPorId);
Router.put('/:id',  validate(vActualizar), actualizarTransaccion);
Router.delete('/:id', eliminarTransaccion);

Router.post('/:id/comprobante', uploadComprobante.single('file'), subirComprobante);

export default Router;
