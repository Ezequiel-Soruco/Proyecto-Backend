import express from 'express';
import { db } from '../config/db.js';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import { listarUsuariosActivos } from '../model/UsuariosModel.js';
import { 
  actualizarUsuarioController, 
  desactivarUsuarioController
} from '../controller/SesionesController.js';

const Router = express.Router();

// LISTAR USUARIOS (solo admin)
Router.get('/', requireAuth, requireRole('Administrador'), async (_req, res) => {
  try {
    const rows = await db.query(`
      SELECT 
        u.id_usuario,
        u.nombres_usuario,
        u.apellidos_usuario,
        u.nombre_usuario,
        u.correo_electronico,
        u.estado_usuario,
        COALESCE(r.nombre_rol, 'Sin rol') AS rol
      FROM usuarios u
      LEFT JOIN usuarios_roles ur ON ur.id_usuario = u.id_usuario
      LEFT JOIN roles r ON r.id_rol = ur.id_rol
      WHERE u.estado_usuario = 'activo'
      ORDER BY u.id_usuario DESC
    `);

    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al listar usuarios' });
  }
});


// ACTUALIZAR USUARIO
Router.put('/:id', requireAuth, requireRole('Administrador'), actualizarUsuarioController);

// DESACTIVAR USUARIO
Router.delete('/:id', requireAuth, requireRole('Administrador'), desactivarUsuarioController);

export default Router;
