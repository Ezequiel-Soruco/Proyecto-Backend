import express from 'express';
import { createCuenta, listCuentas, getCuentaById, updateCuenta, deleteCuenta,transferirEntreCuentas } from '../controller/CuentasController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/auth.js';
import { crear as vCrear, actualizar as vActualizar ,transferir as vTransferir} from '../validators/cuentasValidators.js';

const Router = express.Router();

Router.use(requireAuth); // Todas las rutas requieren autenticación

Router.post('/',    validate(vCrear),      createCuenta);
Router.get('/',     listCuentas);
Router.get('/:id',  getCuentaById);
Router.put('/:id',  validate(vActualizar), updateCuenta);
Router.delete('/:id', deleteCuenta);
Router.post('/transferir', validate(vTransferir), transferirEntreCuentas);
export default Router;
