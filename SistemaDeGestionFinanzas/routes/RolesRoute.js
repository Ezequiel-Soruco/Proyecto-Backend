// routes/RolesRoute.js
import express from 'express';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { listarRoles } from '../model/UsuariosModel.js';

const Router = express.Router();

Router.get('/', requireAuth, requireRole('Administrador'), async (_req, res) => {
  try {
    const rows = await listarRoles();
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al listar roles' });
  }
});

export default Router;
