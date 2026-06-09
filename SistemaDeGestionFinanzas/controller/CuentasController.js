import { db } from '../config/db.js';

// aux para adap a la db sin cambiarla
const _colsCache = new Map();
async function getCols(table) {
  if (_colsCache.has(table)) return _colsCache.get(table);
  const [rows] = await db.query(`SHOW COLUMNS FROM \`${table}\``);
  const set = new Set(rows.map(r => r.Field));
  _colsCache.set(table, set);
  return set;
}
async function hasCol(table, col) { return (await getCols(table)).has(col); }

//crear cuenta
export async function createCuenta(req, res) {
  try {
    const cols = await getCols('cuentas');

    const data = {
      nombre_cuenta: req.body.nombre_cuenta,
      codigo_moneda: req.body.codigo_moneda,
      saldo_inicial_cuenta: req.body.saldo_inicial_cuenta ?? 0,
      descripcion_cuenta: req.body.descripcion_cuenta ?? null,
      estado_cuenta: req.body.estado_cuenta ?? 'activa'
    };

    const fields = Object.keys(data).filter(k => cols.has(k));
    const values = fields.map(f => data[f]);
    const placeholders = fields.map(() => '?').join(', ');

    if (!fields.length) {
      return res.status(400).json({ mensaje: 'No hay campos válidos para insertar en cuentas' });
    }

    const sql = `INSERT INTO cuentas (${fields.join(', ')}) VALUES (${placeholders})`;
    const [r] = await db.query(sql, values);
    return res.status(201).json({ id_cuenta: r.insertId, mensaje: 'Cuenta creada' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al crear cuenta' });
  }
}

//listar cuentas
export async function listCuentas(_req, res) {
  try {
    const cols = await getCols('cuentas');

    const select = ['id_cuenta', 'nombre_cuenta', 'tipo_cuenta', 'codigo_moneda', 'saldo_inicial_cuenta', 'fecha_creacion', 'fecha_actualizacion', 'fecha_eliminacion'
    ].filter(c => cols.has(c));

    const where = cols.has('fecha_eliminacion') ? `WHERE fecha_eliminacion IS NULL` : '';
    const sql = `SELECT ${select.length ? select.join(', ') : '*'} FROM cuentas ${where} ORDER BY id_cuenta DESC`;

    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al listar cuentas' });
  }
}

// listar por id
export async function getCuentaById(req, res) {
  try {
    const { id } = req.params;
    const cols = await getCols('cuentas');

    const select = ['id_cuenta', 'nombre_cuenta', 'codigo_moneda', 'saldo_inicial_cuenta', 'descripcion_cuenta', 'estado_cuenta' ].filter(c => cols.has(c));

    const extra = cols.has('fecha_eliminacion') ? `AND fecha_eliminacion IS NULL` : '';
    const sql = `SELECT ${select.length ? select.join(', ') : '*'} FROM cuentas WHERE id_cuenta = ? ${extra} LIMIT 1`;

    const [rows] = await db.query(sql, [id]);
    if (!rows.length) return res.status(404).json({ mensaje: 'Cuenta no encontrada' });
    return res.json(rows[0]);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al obtener cuenta' });
  }
}

//actualizar 
export async function updateCuenta(req, res) {
  try {
    const { id } = req.params;
    const cols = await getCols('cuentas');

    const posibles = ['nombre_cuenta', 'codigo_moneda', 'saldo_inicial_cuenta', 'descripcion_cuenta', 'estado_cuenta'];

    const sets = [];
    const vals = [];
    for (const k of posibles) {
      if (k in req.body && cols.has(k)) {
        sets.push(`${k} = ?`);
        vals.push(req.body[k]);
      }
    }
    if (!sets.length) return res.status(400).json({ mensaje: 'Sin cambios para actualizar' });

    if (cols.has('fecha_actualizacion')) {
      sets.push(`fecha_actualizacion = NOW()`);
    }

    const sql = `UPDATE cuentas SET ${sets.join(', ')} WHERE id_cuenta = ?`;
    vals.push(id);

    const [r] = await db.query(sql, vals);
    if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Cuenta no encontrada' });
    return res.json({ mensaje: 'Cuenta actualizada' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al actualizar cuenta' });
  }
}

//eliminar
export async function deleteCuenta(req, res) {
  try {
    const { id } = req.params;
    const cols = await getCols('cuentas');
    const id_usuario_elimino = req.usuario?.id_usuario || null;

    if (cols.has('fecha_eliminacion')) {
      let sql = `UPDATE cuentas SET fecha_eliminacion = NOW()`;
      const params = [];
      
      if (cols.has('id_usuario_elimino') && id_usuario_elimino) {
        sql += `, id_usuario_elimino = ?`;
        params.push(id_usuario_elimino);
      }
      
      sql += ` WHERE id_cuenta = ? AND fecha_eliminacion IS NULL`;
      params.push(id);
      
      const [r] = await db.query(sql, params);
      if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Cuenta no encontrada' });
      return res.json({ mensaje: 'Cuenta eliminada' });
    } else {
      const [r] = await db.query(`DELETE FROM cuentas WHERE id_cuenta = ?`, [id]);
      if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Cuenta no encontrada' });
      return res.json({ mensaje: 'Cuenta eliminada' });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al eliminar cuenta' });
  }
}
export async function transferirEntreCuentas(req, res) {
  const errores = req.validationErrors?.();
  if (errores && errores.length) {
    return res.status(400).json({ errores });
  }

  if (!req.usuario || !req.usuario.id_usuario) {
    return res.status(401).json({ mensaje: 'Usuario no autenticado' });
  }

  const {
    id_cuenta_origen,
    id_cuenta_destino,
    monto,
    fecha,
    descripcion,
    id_categoria_origen,
    id_categoria_destino
  } = req.body;

  const id_usuario_registro = req.usuario.id_usuario;

  if (id_cuenta_origen === id_cuenta_destino) {
    return res.status(400).json({ mensaje: 'La cuenta origen y destino deben ser distintas' });
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const fecha_tx = fecha || hoy;

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // 1) ORIGEN: gasto
    const descOrigen =
      descripcion ||
      `Transferencia a cuenta ${id_cuenta_destino}`;

    const [resOrigen] = await conn.query(
      `INSERT INTO transacciones
        (id_cuenta, tipo_transaccion, monto_transaccion, fecha_transaccion,
         descripcion_transaccion, id_categoria, id_usuario_registro)
       VALUES (?, 'gasto', ?, ?, ?, ?, ?)`,
      [
        id_cuenta_origen,
        monto,
        fecha_tx,
        descOrigen,
        id_categoria_origen,
        id_usuario_registro
      ]
    );

    // 2) DESTINO: ingreso
    const descDestino =
      descripcion ||
      `Transferencia desde cuenta ${id_cuenta_origen}`;

    const [resDestino] = await conn.query(
      `INSERT INTO transacciones
        (id_cuenta, tipo_transaccion, monto_transaccion, fecha_transaccion,
         descripcion_transaccion, id_categoria, id_usuario_registro)
       VALUES (?, 'ingreso', ?, ?, ?, ?, ?)`,
      [
        id_cuenta_destino,
        monto,
        fecha_tx,
        descDestino,
        id_categoria_destino,
        id_usuario_registro
      ]
    );

    await conn.commit();

    return res.status(201).json({
      mensaje: 'Transferencia realizada correctamente',
      origen: {
        id_transaccion: resOrigen.insertId,
        id_cuenta: id_cuenta_origen,
        id_categoria: id_categoria_origen
      },
      destino: {
        id_transaccion: resDestino.insertId,
        id_cuenta: id_cuenta_destino,
        id_categoria: id_categoria_destino
      }
    });
  } catch (e) {
    console.error('Error en transferirEntreCuentas:', e);
    await conn.rollback();
    return res.status(500).json({ mensaje: 'Error al realizar la transferencia' });
  } finally {
    conn.release();
  }
}