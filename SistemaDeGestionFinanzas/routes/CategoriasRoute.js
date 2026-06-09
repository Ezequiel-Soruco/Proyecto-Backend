import express from 'express';
import { postCategoria, getCategorias, getCategoriaPorId, putCategoria, deleteCategoria } from '../controller/CategoriasController.js';
import { validate } from '../middlewares/validate.js';
import { requireAuth } from '../middlewares/auth.js';
import { crear as vCrear, actualizar as vActualizar } from '../validators/categoriasValidators.js';

const Router = express.Router();

Router.use(requireAuth); // Todas las rutas requieren autenticación

Router.post('/',    validate(vCrear),      postCategoria);
Router.get('/',     getCategorias);
Router.get('/:id',  getCategoriaPorId);
Router.put('/:id',  validate(vActualizar), putCategoria);
Router.delete('/:id', deleteCategoria);

export default Router;
