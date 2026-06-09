import express from 'express';
import { registrar, login, logout, me } from '../controller/AuthController.js';
import { listarSesiones } from '../controller/SesionesController.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { registro as vRegistro, login as vLogin } from '../validators/authValidators.js';

const Router = express.Router();

Router.post('/registro', validate(vRegistro), registrar);
Router.post('/login',    validate(vLogin),    login);
Router.post('/logout',   requireAuth, logout);
Router.get('/me',        requireAuth,         me);
Router.get('/sesiones',  requireAuth, requireRole('Administrador'), listarSesiones);

export default Router;
