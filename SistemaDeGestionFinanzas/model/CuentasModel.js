import { db } from '../config/db.js';

export const crearCuenta = async ({ nombre_cuenta, tipo_cuenta, codigo_moneda = 'BOB', saldo_inicial_cuenta = 0 }) => {
  const [res] = await db.query(
    `INSERT INTO cuentas (nombre_cuenta, tipo_cuenta, codigo_moneda, saldo_inicial_cuenta) VALUES (?, ?, ?, ?)`,
    [nombre_cuenta, tipo_cuenta, codigo_moneda, saldo_inicial_cuenta]
  );
  return { id_cuenta: res.insertId, mensaje: 'Cuenta creada' };
};

export const listarCuentas = async ({ incluirEliminadas = false } = {}) => {
  let sql = `
    SELECT id_cuenta, nombre_cuenta, tipo_cuenta, codigo_moneda, saldo_inicial_cuenta, fecha_creacion, fecha_actualizacion FROM cuentas`;
  if (!incluirEliminadas) sql += ` WHERE fecha_eliminacion IS NULL`;
  sql += ` ORDER BY nombre_cuenta ASC`;
  const [rows] = await db.query(sql);
  return rows;
};

export const obtenerCuentaPorId = async (id_cuenta) => {
  const [rows] = await db.query(
    `SELECT id_cuenta, nombre_cuenta, tipo_cuenta, codigo_moneda, saldo_inicial_cuenta, fecha_creacion, fecha_actualizacion FROM cuentas
     WHERE id_cuenta = ? AND fecha_eliminacion IS NULL`,
    [id_cuenta]
  );
  return rows[0] || null;
};

export const actualizarCuenta = async (id_cuenta, { nombre_cuenta, tipo_cuenta, codigo_moneda, saldo_inicial_cuenta }) => {
  const [res] = await db.query(
    `UPDATE cuentas
     SET nombre_cuenta = ?, tipo_cuenta = ?, codigo_moneda = ?, saldo_inicial_cuenta = ? WHERE id_cuenta = ? AND fecha_eliminacion IS NULL`, [nombre_cuenta, tipo_cuenta, codigo_moneda, saldo_inicial_cuenta, id_cuenta]
  );
  return { actualizado: res.affectedRows > 0 };
};

export const eliminarCuenta = async (id_cuenta, id_usuario_elimino = null) => {
  const [res] = await db.query(
    `UPDATE cuentas SET fecha_eliminacion = NOW(), id_usuario_elimino = ? WHERE id_cuenta = ? AND fecha_eliminacion IS NULL`, [id_usuario_elimino, id_cuenta]
  );
  return { eliminado: res.affectedRows > 0 };
};
