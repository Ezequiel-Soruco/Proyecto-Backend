import { db } from '../config/db.js';

export const crearTransaccion = async ({
  id_cuenta, id_categoria, id_usuario_registro,
  fecha_transaccion, descripcion_transaccion, monto_transaccion,
  tipo_transaccion, url_comprobante = null
}) => {
  const [res] = await db.query(
    `INSERT INTO transacciones (id_cuenta, id_categoria, id_usuario_registro, fecha_transaccion,
      descripcion_transaccion, monto_transaccion, tipo_transaccion, url_comprobante)  VALUES (?,?,?,?,?,?,?,?)`,
    [id_cuenta, id_categoria, id_usuario_registro, fecha_transaccion,
     descripcion_transaccion || null, monto_transaccion, tipo_transaccion, url_comprobante]
  );
  return { id_transaccion: res.insertId, mensaje: 'Transacción creada' };
};

export const listarTransacciones = async (filtros = {}) => {
  const { desde, hasta, tipo, id_cuenta, id_categoria, incluirEliminadas = false } = filtros;
  let sql = `SELECT t.id_transaccion, t.fecha_transaccion, t.descripcion_transaccion, t.monto_transaccion, t.tipo_transaccion,
      t.id_cuenta, c.nombre_cuenta, c.codigo_moneda, t.id_categoria, cat.nombre_categoria, t.id_usuario_registro, t.url_comprobante, t.fecha_creacion, t.fecha_actualizacion
    FROM transacciones t JOIN cuentas c     ON c.id_cuenta = t.id_cuenta JOIN categorias cat ON cat.id_categoria = t.id_categoria`;
  const where = [];
  const params = [];

  if (!incluirEliminadas) where.push(`t.fecha_eliminacion IS NULL`);
  if (desde) { where.push(`t.fecha_transaccion >= ?`); params.push(desde); }
  if (hasta) { where.push(`t.fecha_transaccion <= ?`); params.push(hasta); }
  if (tipo)  { where.push(`t.tipo_transaccion = ?`); params.push(tipo); }
  if (id_cuenta)   { where.push(`t.id_cuenta = ?`); params.push(id_cuenta); }
  if (id_categoria){ where.push(`t.id_categoria = ?`); params.push(id_categoria); }

  if (where.length) sql += ` WHERE ` + where.join(' AND ');
  sql += ` ORDER BY t.fecha_transaccion DESC, t.id_transaccion DESC`;

  const [rows] = await db.query(sql, params);
  return rows;
};

export const obtenerTransaccionPorId = async (id_transaccion) => {
  const [rows] = await db.query(
    `SELECT t.id_transaccion, t.fecha_transaccion, t.descripcion_transaccion, t.monto_transaccion, t.tipo_transaccion,
       t.id_cuenta, c.nombre_cuenta, c.codigo_moneda, t.id_categoria, cat.nombre_categoria, t.id_usuario_registro, t.url_comprobante,
       t.fecha_creacion, t.fecha_actualizacion FROM transacciones t JOIN cuentas c      ON c.id_cuenta = t.id_cuenta
     JOIN categorias cat ON cat.id_categoria = t.id_categoria
     WHERE t.id_transaccion = ? AND t.fecha_eliminacion IS NULL`,
    [id_transaccion]
  );
  return rows[0] || null;
};

export const actualizarTransaccion = async (id_transaccion, datos) => {
  const {
    id_cuenta, id_categoria, id_usuario_registro,
    fecha_transaccion, descripcion_transaccion,
    monto_transaccion, tipo_transaccion, url_comprobante
  } = datos;

  const [res] = await db.query(
    `UPDATE transacciones
     SET id_cuenta = ?, id_categoria = ?, id_usuario_registro = ?,
         fecha_transaccion = ?, descripcion_transaccion = ?,
         monto_transaccion = ?, tipo_transaccion = ?, url_comprobante = ?
     WHERE id_transaccion = ? AND fecha_eliminacion IS NULL`,
    [id_cuenta, id_categoria, id_usuario_registro, fecha_transaccion,
     descripcion_transaccion || null, monto_transaccion, tipo_transaccion, url_comprobante || null, id_transaccion]
  );
  return { actualizado: res.affectedRows > 0 };
};

export const eliminarTransaccion = async (id_transaccion, id_usuario_elimino = null) => {
  const [res] = await db.query(
    `UPDATE transacciones
     SET fecha_eliminacion = NOW(), id_usuario_elimino = ?
     WHERE id_transaccion = ? AND fecha_eliminacion IS NULL`,
    [id_usuario_elimino, id_transaccion]
  );
  return { eliminado: res.affectedRows > 0 };
};

export const resumenMensual = async () => {
  const [rows] = await db.query(
    `SELECT anio, mes, monto_total_ingresos, monto_total_gastos
     FROM vw_resumen_mensual_ingresos_gastos
     ORDER BY anio DESC, mes DESC`
  );
  return rows;
};
