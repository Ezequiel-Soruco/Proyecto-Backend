import {crearCategoria, listarCategorias, obtenerCategoriaPorId, actualizarCategoria, eliminarCategoria} from '../model/CategoriasModel.js';

function getIdUsuario(req) {
  return req.usuario?.id_usuario || null;
}

const tiposValidos = new Set(['ingreso', 'gasto']);
const esHex = (s) => /^#[0-9A-Fa-f]{6}$/.test(String(s || ''));

export const postCategoria = async (req, res) => {
  try {
    const { nombre_categoria, tipo_categoria, color_hex_categoria } = req.body;
    if (!nombre_categoria || !tipo_categoria) {
      return res.status(400).json({ mensaje: 'nombre_categoria y tipo_categoria son obligatorios' });
    }
    if (!tiposValidos.has(String(tipo_categoria))) {
      return res.status(400).json({ mensaje: "tipo_categoria debe ser 'ingreso' o 'gasto'" });
    }
    if (color_hex_categoria && !esHex(color_hex_categoria)) {
      return res.status(400).json({ mensaje: 'color_hex_categoria debe ser #RRGGBB' });
    }
    const r = await crearCategoria({ nombre_categoria, tipo_categoria, color_hex_categoria });
    res.status(201).json(r);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al crear categoría' });
  }
};

export const getCategorias = async (req, res) => {
  try {
    const { tipo, incluirEliminadas } = req.query;
    if (tipo && !tiposValidos.has(String(tipo))) {
      return res.status(400).json({ mensaje: "tipo debe ser 'ingreso' o 'gasto'" });
    }
    const data = await listarCategorias({
      tipo: tipo || undefined,
      incluirEliminadas: incluirEliminadas === 'true'
    });
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al listar categorías' });
  }
};

export const getCategoriaPorId = async (req, res) => {
  try {
    const data = await obtenerCategoriaPorId(req.params.id);
    if (!data) return res.status(404).json({ mensaje: 'Categoría no encontrada' });
    res.json(data);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al obtener categoría' });
  }
};

export const putCategoria = async (req, res) => {
  try {
    const { nombre_categoria, tipo_categoria, color_hex_categoria } = req.body;
    if (!nombre_categoria || !tipo_categoria) {
      return res.status(400).json({ mensaje: 'nombre_categoria y tipo_categoria son obligatorios' });
    }
    if (!tiposValidos.has(String(tipo_categoria))) {
      return res.status(400).json({ mensaje: "tipo_categoria debe ser 'ingreso' o 'gasto'" });
    }
    if (color_hex_categoria && !esHex(color_hex_categoria)) {
      return res.status(400).json({ mensaje: 'color_hex_categoria debe ser #RRGGBB' });
    }
    const r = await actualizarCategoria(req.params.id, { nombre_categoria, tipo_categoria, color_hex_categoria });
    if (!r.actualizado) return res.status(404).json({ mensaje: 'No encontrada o ya eliminada' });
    res.json({ mensaje: 'Categoría actualizada' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al actualizar categoría' });
  }
};

export const deleteCategoria = async (req, res) => {
  try {
    const id_usuario_elimino = getIdUsuario(req);
    const r = await eliminarCategoria(req.params.id, id_usuario_elimino);
    if (!r.eliminado) return res.status(404).json({ mensaje: 'No encontrada o ya eliminada' });
    res.json({ mensaje: 'Categoría eliminada lógicamente' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al eliminar categoría' });
  }
};
