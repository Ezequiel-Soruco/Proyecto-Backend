import { db } from '../config/db.js';

export const crearCategoria = async ({ nombre_categoria, tipo_categoria, color_hex_categoria = '#999999' }) => {
  const [res] = await db.query(
    `INSERT INTO categorias (nombre_categoria, tipo_categoria, color_hex_categoria) VALUES (?, ?, ?)`, [nombre_categoria, tipo_categoria, color_hex_categoria]);
  return { id_categoria: res.insertId, mensaje: 'Categoría creada' };
};

export const listarCategorias = async ({ tipo, incluirEliminadas = false } = {}) => {
  let sql = `
    SELECT id_categoria, nombre_categoria, tipo_categoria, color_hex_categoria,
           fecha_creacion, fecha_actualizacion
    FROM categorias`;
  const where = [];
  const params = [];
  if (!incluirEliminadas) where.push('fecha_eliminacion IS NULL');
  if (tipo) { where.push('tipo_categoria = ?'); params.push(tipo); }
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY nombre_categoria ASC';
  const [rows] = await db.query(sql, params);
  return rows;
};

export const obtenerCategoriaPorId = async (id_categoria) => {
  const [rows] = await db.query(
    `SELECT id_categoria, nombre_categoria, tipo_categoria, color_hex_categoria,
            fecha_creacion, fecha_actualizacion
     FROM categorias
     WHERE id_categoria = ? AND fecha_eliminacion IS NULL`,
    [id_categoria]
  );
  return rows[0] || null;
};

export const actualizarCategoria = async (id_categoria, { nombre_categoria, tipo_categoria, color_hex_categoria }) => {
  const [res] = await db.query(
    `UPDATE categorias
     SET nombre_categoria = ?, tipo_categoria = ?, color_hex_categoria = ?
     WHERE id_categoria = ? AND fecha_eliminacion IS NULL`,
    [nombre_categoria, tipo_categoria, color_hex_categoria, id_categoria]
  );
  return { actualizado: res.affectedRows > 0 };
};

export const eliminarCategoria = async (id_categoria, id_usuario_elimino = null) => {
  const [res] = await db.query(
    `UPDATE categorias
     SET fecha_eliminacion = NOW(), id_usuario_elimino = ?
     WHERE id_categoria = ? AND fecha_eliminacion IS NULL`,
    [id_usuario_elimino, id_categoria]
  );
  return { eliminado: res.affectedRows > 0 };
};
