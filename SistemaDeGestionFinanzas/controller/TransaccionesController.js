import { db } from '../config/db.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

const _colsCache = new Map();
async function getCols(table) {
  if (_colsCache.has(table)) return _colsCache.get(table);
  const [rows] = await db.query(`SHOW COLUMNS FROM \`${table}\``);
  const set = new Set(rows.map(r => r.Field));
  _colsCache.set(table, set);
  return set;
}
async function hasCol(table, col) { return (await getCols(table)).has(col); }

//crear
export async function crearTransaccion(req, res) {
  try {
    if (!req.usuario || !req.usuario.id_usuario) {
      return res.status(401).json({ mensaje: 'Usuario no autenticado' });
    }

    const cols = await getCols('transacciones');
    const data = {
      id_cuenta: req.body.id_cuenta,
      tipo_transaccion: req.body.tipo_transaccion,   
      monto_transaccion: req.body.monto_transaccion,
      fecha_transaccion: req.body.fecha_transaccion, 
      id_categoria: req.body.id_categoria ?? null,
      descripcion_transaccion: req.body.descripcion_transaccion ?? null
    };

    if (cols.has('id_usuario_registro')) {
      data.id_usuario_registro = req.usuario.id_usuario;
    }

    const fields = Object.keys(data).filter(k => cols.has(k));
    if (!fields.length) return res.status(400).json({ mensaje: 'No hay campos válidos para insertar' });

    const values = fields.map(f => data[f]);
    const placeholders = fields.map(() => '?').join(', ');
    const sql = `INSERT INTO transacciones (${fields.join(', ')}) VALUES (${placeholders})`;

    const [r] = await db.query(sql, values);
    return res.status(201).json({ id_transaccion: r.insertId, mensaje: 'Transacción creada' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al crear transacción' });
  }
}

//listar
export async function listarTransacciones(_req, res) {
  try {
    const cols = await getCols('transacciones');
    const select = ['id_transaccion', 'id_cuenta', 'tipo_transaccion', 'monto_transaccion', 'fecha_transaccion', 'id_categoria', 'descripcion_transaccion',
      'url_comprobante'].filter(c => cols.has(c));

    const where = cols.has('fecha_eliminacion') ? `WHERE fecha_eliminacion IS NULL` : '';
    const order = cols.has('fecha_transaccion') ? 'ORDER BY fecha_transaccion DESC, id_transaccion DESC' : 'ORDER BY id_transaccion DESC';
    const sql = `SELECT ${select.length ? select.join(', ') : '*'} FROM transacciones ${where} ${order}`;

    const [rows] = await db.query(sql);
    return res.json(rows);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al listar transacciones' });
  }
}

//leer por id
export async function obtenerTransaccionPorId(req, res) {
  try {
    const { id } = req.params;
    const cols = await getCols('transacciones');
    const select = ['id_transaccion', 'id_cuenta', 'tipo_transaccion', 'monto_transaccion', 'fecha_transaccion', 'id_categoria', 'descripcion_transaccion', 'url_comprobante'
    ].filter(c => cols.has(c));

    const extra = cols.has('fecha_eliminacion') ? `AND fecha_eliminacion IS NULL` : '';
    const sql = `SELECT ${select.length ? select.join(', ') : '*'} 
                 FROM transacciones 
                 WHERE id_transaccion = ? ${extra} LIMIT 1`;

    const [rows] = await db.query(sql, [id]);
    if (!rows.length) return res.status(404).json({ mensaje: 'Transacción no encontrada' });
    return res.json(rows[0]);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al obtener transacción' });
  }
}

//actualizar
export async function actualizarTransaccion(req, res) {
  try {
    const { id } = req.params;
    const cols = await getCols('transacciones');

    const posibles = ['id_cuenta', 'tipo_transaccion', 'monto_transaccion', 'fecha_transaccion', 'id_categoria', 'descripcion_transaccion' ];

    const sets = [];
    const vals = [];
    for (const k of posibles) {
      if (k in req.body && cols.has(k)) {
        sets.push(`${k} = ?`);
        vals.push(req.body[k]);
      }
    }
    if (!sets.length) return res.status(400).json({ mensaje: 'Sin cambios para actualizar' });
    if (cols.has('fecha_actualizacion')) sets.push(`fecha_actualizacion = NOW()`);
    
    if (cols.has('id_usuario_registro') && req.usuario && req.usuario.id_usuario) {
      sets.push(`id_usuario_registro = ?`);
      vals.push(req.usuario.id_usuario);
    }

    const sql = `UPDATE transacciones SET ${sets.join(', ')} WHERE id_transaccion = ?`;
    vals.push(id);

    const [r] = await db.query(sql, vals);
    if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Transacción no encontrada' });
    return res.json({ mensaje: 'Transacción actualizada' });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al actualizar transacción' });
  }
}

//eliminar
export async function eliminarTransaccion(req, res) {
  try {
    const { id } = req.params;
    const cols = await getCols('transacciones');
    const id_usuario_elimino = req.usuario?.id_usuario || null;

    if (cols.has('fecha_eliminacion')) {
      let sql = `UPDATE transacciones SET fecha_eliminacion = NOW()`;
      const params = [];
      
      // Si existe la columna id_usuario_elimino, la actualizamos
      if (cols.has('id_usuario_elimino') && id_usuario_elimino) {
        sql += `, id_usuario_elimino = ?`;
        params.push(id_usuario_elimino);
      }
      
      sql += ` WHERE id_transaccion = ? AND fecha_eliminacion IS NULL`;
      params.push(id);
      
      const [r] = await db.query(sql, params);
      if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Transacción no encontrada' });
      return res.json({ mensaje: 'Transacción eliminada (lógica)' });
    } else {
      const [r] = await db.query(`DELETE FROM transacciones WHERE id_transaccion = ?`, [id]);
      if (r.affectedRows === 0) return res.status(404).json({ mensaje: 'Transacción no encontrada' });
      return res.json({ mensaje: 'Transacción eliminada' });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al eliminar transacción' });
  }
}

//cargar comprobante
export async function subirComprobante(req, res) {
  try {
    const id = parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ mensaje: 'id inválido' });
    }
    if (!req.file) {
      return res.status(400).json({ mensaje: 'Archivo requerido: form-data key "file"' });
    }

    const absPath = req.file.path;
    const relFromProject = path.relative(path.resolve(__dirname, '..'), absPath).replace(/\\/g, '/');
    const webPath = relFromProject.startsWith('uploads/')
      ? relFromProject
      : `uploads/comprobantes/${req.file.filename}`;
    const publicUrl = `${req.protocol}://${req.get('host')}/${webPath}`;

    // Guardar en BD
    let guardado = false;
    if (await hasCol('transacciones', 'url_comprobante')) {
      const [r] = await db.query(
        `UPDATE transacciones SET url_comprobante = ? WHERE id_transaccion = ?`,
        [publicUrl, id]
      );
      guardado = r.affectedRows > 0;
    }

    return res.status(201).json({
      id_transaccion: id,
      filename: req.file.filename,
      url: publicUrl,
      guardado_en_bd: guardado
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ mensaje: 'Error al subir comprobante' });
  }
}