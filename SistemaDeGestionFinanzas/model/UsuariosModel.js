import { db } from '../config/db.js';

const _colsCache = new Map();

async function getCols(table) {
  if (_colsCache.has(table)) return _colsCache.get(table);
  const [rows] = await db.query(`SHOW COLUMNS FROM \`${table}\``);
  const set = new Set(rows.map(r => r.Field));
  _colsCache.set(table, set);
  return set;
}

async function hasCol(table, col) {
  const cols = await getCols(table);
  return cols.has(col);
}

function pickExisting(colsSet, candidates) {
  return candidates.filter(c => colsSet.has(c));
}

//Crear usuario
export async function crearUsuario({ nombres_usuario, apellidos_usuario, correo_electronico, nombre_usuario, contrasena_encriptada, nivel_seguridad_contrasena = 'intermedio' }) {
  const cols = await getCols('usuarios');

  const baseFields = ['nombres_usuario', 'apellidos_usuario', 'correo_electronico', 'nombre_usuario', 'contrasena_encriptada'];

  if (cols.has('nivel_seguridad_contrasena')) baseFields.push('nivel_seguridad_contrasena');
  if (cols.has('estado_usuario')) baseFields.push('estado_usuario'); // p.ej. 'activo'

  const values = [];
  const dataMap = { nombres_usuario, apellidos_usuario, correo_electronico, nombre_usuario, contrasena_encriptada, nivel_seguridad_contrasena, estado_usuario: 'activo' };

  const fieldsFinal = baseFields.filter(f => cols.has(f));
  const placeholders = fieldsFinal.map(() => '?').join(', ');
  fieldsFinal.forEach(f => values.push(dataMap[f]));

  const sql = `INSERT INTO usuarios (${fieldsFinal.join(', ')}) VALUES (${placeholders})`;
  const [r] = await db.query(sql, values);
  return { id_usuario: r.insertId };
}

// Busca por nombre de usuario o correo
export async function buscarPorUsuarioOCorreo(ident) {
  const cols = await getCols('usuarios');
  let sql = `SELECT * FROM usuarios WHERE nombre_usuario = ?`;
  const params = [ident];

  if (cols.has('correo_electronico')) {
    sql = `SELECT * FROM usuarios WHERE (nombre_usuario = ? OR correo_electronico = ?) LIMIT 1`;
    params.push(ident);
  } else {
    sql = `SELECT * FROM usuarios WHERE nombre_usuario = ? LIMIT 1`;
  }

  const [rows] = await db.query(sql, params);
  return rows[0] || null;
}

// Lista usuarios
// Lista usuarios
export async function listarUsuariosActivos() {
  const sql = `
    SELECT 
      u.id_usuario,
      u.nombres_usuario,
      u.apellidos_usuario,
      u.nombre_usuario,
      u.correo_electronico,
      u.estado_usuario,
      COALESCE(r.nombre_rol, 'Sin rol') AS nombre_rol
    FROM usuarios u
    LEFT JOIN usuarios_roles ur ON ur.id_usuario = u.id_usuario
    LEFT JOIN roles r ON r.id_rol = ur.id_rol
    WHERE u.estado_usuario = 'activo'
    ORDER BY u.id_usuario DESC
  `;

  const [rows] = await db.query(sql);
  return rows;
}


// Actualizar usuario (nombre, apellidos, correo, usuario, estado)
// Actualizar usuario (nombre, apellidos, correo, usuario, estado)
export async function actualizarUsuario(id_usuario, {
  nombres_usuario,
  apellidos_usuario,
  correo_electronico,
  nombre_usuario,
  estado_usuario
}) {
  const cols = await getCols('usuarios');
  const sets = [];
  const vals = [];

  if (cols.has('nombres_usuario') && nombres_usuario !== undefined) {
    sets.push('nombres_usuario = ?');
    vals.push(nombres_usuario);
  }
  if (cols.has('apellidos_usuario') && apellidos_usuario !== undefined) {
    sets.push('apellidos_usuario = ?');
    vals.push(apellidos_usuario);
  }
  if (cols.has('correo_electronico') && correo_electronico !== undefined) {
    sets.push('correo_electronico = ?');
    vals.push(correo_electronico);
  }
  if (cols.has('nombre_usuario') && nombre_usuario !== undefined) {
    sets.push('nombre_usuario = ?');
    vals.push(nombre_usuario);
  }
  if (cols.has('estado_usuario') && estado_usuario !== undefined) {
    sets.push('estado_usuario = ?');
    vals.push(estado_usuario);
  }

  if (!sets.length) return { actualizado: false };

  const sql = `UPDATE usuarios SET ${sets.join(', ')} WHERE id_usuario = ?`;
  vals.push(id_usuario);

  const [r] = await db.query(sql, vals);
  return { actualizado: r.affectedRows > 0 };
}

// “Eliminar” = desactivar usuario
export async function desactivarUsuario(id_usuario) {
  const cols = await getCols('usuarios');
  if (cols.has('estado_usuario')) {
    const [r] = await db.query(
      `UPDATE usuarios SET estado_usuario = 'inactivo' WHERE id_usuario = ?`,
      [id_usuario]
    );
    return { eliminado: r.affectedRows > 0 };
  } else {
    const [r] = await db.query(
      `DELETE FROM usuarios WHERE id_usuario = ?`,
      [id_usuario]
    );
    return { eliminado: r.affectedRows > 0 };
  }
}



// Actualiza ultimo ingreso
export async function actualizarUltimoIngreso(id_usuario) {
  if (await hasCol('usuarios', 'fecha_ultimo_ingreso')) {
    await db.query(`UPDATE usuarios SET fecha_ultimo_ingreso = NOW() WHERE id_usuario = ?`, [id_usuario]);
  }
}

//roles
export async function asegurarRol(nombre_rol, descripcion_rol = null) {
  const [r1] = await db.query(`SELECT id_rol FROM roles WHERE nombre_rol = ? LIMIT 1`, [nombre_rol]);
  if (r1.length) return r1[0].id_rol;

  const cols = await getCols('roles');
  if (cols.has('descripcion_rol')) {
    const [r2] = await db.query(
      `INSERT INTO roles (nombre_rol, descripcion_rol) VALUES (?, ?)`,
      [nombre_rol, descripcion_rol]
    );
    return r2.insertId;
  } else {
    const [r2] = await db.query(
      `INSERT INTO roles (nombre_rol) VALUES (?)`,
      [nombre_rol]
    );
    return r2.insertId;
  }
}

// Asigna rol
export async function asignarRol(id_usuario, id_rol) {
  const cols = await getCols('usuarios_roles');
  if (cols.has('fecha_asignacion')) {
    await db.query(
      `INSERT IGNORE INTO usuarios_roles (id_usuario, id_rol, fecha_asignacion) VALUES (?, ?, NOW())`,
      [id_usuario, id_rol]
    );
  } else {
    await db.query(
      `INSERT IGNORE INTO usuarios_roles (id_usuario, id_rol) VALUES (?, ?)`,
      [id_usuario, id_rol]
    );
  }
}

//obtiene rol
export async function obtenerRolesDeUsuario(id_usuario) {
  const [rows] = await db.query(`
    SELECT r.id_rol, r.nombre_rol
    FROM usuarios_roles ur
    JOIN roles r ON r.id_rol = ur.id_rol
    WHERE ur.id_usuario = ?
  `, [id_usuario]);
  return rows;
}

//lista rol
export async function listarRoles() {
  const cols = await getCols('roles');
  const selectCols = pickExisting(cols, ['id_rol', 'nombre_rol', 'descripcion_rol']);
  const campos = selectCols.length ? selectCols.join(', ') : '*';
  const [rows] = await db.query(`SELECT ${campos} FROM roles ORDER BY nombre_rol ASC`);
  return rows;
}

//sesiones
let sesionCheckDone = false;
let sesionHasIp = false;
let sesionHasUA = false;

async function ensureSesionesColumns() {
  if (sesionCheckDone) return;
  const cols = await getCols('sesiones');
  sesionHasIp = cols.has('direccion_ip') || cols.has('ip_origen');
  sesionHasUA = cols.has('nombre_navegador') || cols.has('agente_usuario') || cols.has('user_agent');
  sesionCheckDone = true;
}

// registra
export async function registrarIngresoSesion({ id_sesion, id_usuario, ip_origen, user_agent, nombre_navegador }) {
  await ensureSesionesColumns();
  const cols = await getCols('sesiones');

  const hasDireccionIp = cols.has('direccion_ip');
  const hasIpOrigen = cols.has('ip_origen');
  const hasNombreNavegador = cols.has('nombre_navegador');
  const hasAgenteUsuario = cols.has('agente_usuario');
  const hasUserAgent = cols.has('user_agent');

  let navNombre = nombre_navegador || '';
  if (!navNombre && user_agent && hasNombreNavegador) {
    if (user_agent.includes('Chrome') && !user_agent.includes('Edg')) navNombre = 'Chrome';
    else if (user_agent.includes('Firefox')) navNombre = 'Firefox';
    else if (user_agent.includes('Safari') && !user_agent.includes('Chrome')) navNombre = 'Safari';
    else if (user_agent.includes('Edg')) navNombre = 'Edge';
    else if (user_agent.includes('Opera')) navNombre = 'Opera';
    else navNombre = user_agent.substring(0, 60);
  }

  if (hasDireccionIp && hasNombreNavegador && hasAgenteUsuario) {
    //estructura de la bd
    await db.query(
      `INSERT INTO sesiones (id_sesion, id_usuario, direccion_ip, nombre_navegador, agente_usuario, fecha_hora_ingreso)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      [id_sesion, id_usuario, ip_origen || '', navNombre || 'Desconocido', user_agent || '']
    );
  } else if (hasIpOrigen && hasUserAgent) {
    await db.query(
      `INSERT INTO sesiones (id_sesion, id_usuario, ip_origen, user_agent, fecha_hora_ingreso)
       VALUES (?, ?, ?, ?, NOW())`,
      [id_sesion, id_usuario, ip_origen || '', user_agent || '']
    );
  } else {
    await db.query(
      `INSERT INTO sesiones (id_sesion, id_usuario, fecha_hora_ingreso) VALUES (?, ?, NOW())`, [id_sesion, id_usuario]
    );
  }
}

// Marca salida
export async function registrarSalidaSesion({ id_sesion }) {
  const hasSalida = await hasCol('sesiones', 'fecha_hora_salida');
  if (hasSalida) {
    await db.query(`UPDATE sesiones SET fecha_hora_salida = NOW()
       WHERE id_sesion = ? AND (fecha_hora_salida IS NULL OR fecha_hora_salida = '0000-00-00 00:00:00')`, [id_sesion]);
  } else {
  }
}

// Lista sesiones
export async function listarSesiones({ id_usuario, desde, hasta }) {
  await ensureSesionesColumns();

  const wh = [];
  const p = [];
  if (id_usuario) { wh.push('s.id_usuario = ?'); p.push(id_usuario); }
  if (desde) { wh.push('s.fecha_hora_ingreso >= ?'); p.push(desde); }
  if (hasta) { wh.push('s.fecha_hora_ingreso <= ?'); p.push(hasta); }

  const cols = await getCols('sesiones');
  const baseCols = ['s.id_sesion', 's.id_usuario', 'u.nombre_usuario',];

  if (cols.has('direccion_ip')) baseCols.push('s.direccion_ip');
  else if (cols.has('ip_origen')) baseCols.push('s.ip_origen');
  if (cols.has('nombre_navegador')) baseCols.push('s.nombre_navegador');
  if (cols.has('agente_usuario')) baseCols.push('s.agente_usuario');
  else if (cols.has('user_agent')) baseCols.push('s.user_agent');
  baseCols.push('s.fecha_hora_ingreso');

  // agrega salida
  if (await hasCol('sesiones', 'fecha_hora_salida')) {
    baseCols.push('s.fecha_hora_salida');
  }

  const sql = `SELECT ${baseCols.join(', ')} FROM sesiones s JOIN usuarios u ON u.id_usuario = s.id_usuario ${wh.length ? 'WHERE ' + wh.join(' AND ') : ''} ORDER BY s.fecha_hora_ingreso DESC`;

  const [rows] = await db.query(sql, p);
  return rows;
}
