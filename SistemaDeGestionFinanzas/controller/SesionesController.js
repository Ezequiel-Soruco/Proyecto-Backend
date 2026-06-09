import { listarSesiones as listarSesionesModel } from '../model/UsuariosModel.js';
import { listarUsuariosActivos, actualizarUsuario, desactivarUsuario} from '../model/UsuariosModel.js';

export async function listarSesiones(req, res) {
  try {
    const { id_usuario, desde, hasta } = req.query;
    const sesiones = await listarSesionesModel({
      id_usuario: id_usuario ? parseInt(id_usuario, 10) : undefined,
      desde: desde || undefined,
      hasta: hasta || undefined
    });
    res.json(sesiones);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al listar sesiones' });
  }
}

export async function actualizarUsuarioController(req, res) {
  try {
    const { id } = req.params;
    const resultado = await actualizarUsuario(id, req.body);
    if (!resultado.actualizado) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado o sin cambios' });
    }
    res.json({ mensaje: 'Usuario actualizado' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al actualizar usuario' });
  }
}

export async function desactivarUsuarioController(req, res) {
  try {
    const { id } = req.params;
    const resultado = await desactivarUsuario(id);
    if (!resultado.eliminado) {
      return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
    res.json({ mensaje: 'Usuario desactivado' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al desactivar usuario' });
  }
}