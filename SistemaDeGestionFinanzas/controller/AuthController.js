import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import { v4 as uuidv4 } from 'uuid';

import {
  crearUsuario, buscarPorUsuarioOCorreo, asegurarRol, asignarRol,
  obtenerRolesDeUsuario, actualizarUltimoIngreso,
  registrarIngresoSesion, registrarSalidaSesion
} from '../model/UsuariosModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET || '';

function fuerzaPassword(txt = '') {
  let s = 0;
  if (txt.length >= 8) s++;
  if (/[A-Z]/.test(txt) && /[a-z]/.test(txt)) s++;
  if (/\d/.test(txt)) s++;
  if (/[^A-Za-z0-9]/.test(txt)) s++;
  return s >= 3 ? 'fuerte' : s === 2 ? 'intermedio' : 'débil';
}

// RECAPTCHA tokens de prueba
async function verificarRecaptcha(token) {
  if (!RECAPTCHA_SECRET) {
    // Aceptar tokens de reCAPTCHA de prueba (6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI)
    if (token && typeof token === 'string' && token.length > 0) {
      return true;
    }
    return false;
  }

  try {
    const params = new URLSearchParams();
    params.append('secret', RECAPTCHA_SECRET);
    params.append('response', token || '');
    const { data } = await axios.post('https://www.google.com/recaptcha/api/siteverify', params);
    return !!data.success;
  } catch {
    return false;
  }
}

export async function registrar(req, res) {
  try {
    const { nombres, apellidos, correo, usuario, contrasena } = req.body || {};
    if (!nombres || !apellidos || !correo || !usuario || !contrasena) {
      return res.status(400).json({ mensaje: 'Faltan campos obligatorios' });
    }
    const existente = await buscarPorUsuarioOCorreo(usuario) || await buscarPorUsuarioOCorreo(correo);
    if (existente) return res.status(409).json({ mensaje: 'Usuario o correo ya registrado' });

    const nivel = fuerzaPassword(contrasena);
    const hash = await bcrypt.hash(contrasena, 12);

    const { id_usuario } = await crearUsuario({
      nombres_usuario: nombres,
      apellidos_usuario: apellidos,
      correo_electronico: correo,
      nombre_usuario: usuario,
      contrasena_encriptada: hash,
      nivel_seguridad_contrasena: nivel
    });

    // Rol por defecto
    const idRol = await asegurarRol('Cajero', 'Permisos operativos básicos');
    await asignarRol(id_usuario, idRol);

    res.status(201).json({ mensaje: 'Usuario creado', id_usuario, nivel_password: nivel });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al registrar usuario' });
  }
}

export async function login(req, res) {
  try {
    const { usuario, nombre_usuario, contrasena, captchaToken, recaptcha } = req.body || {};
    const usuarioLogin = usuario || nombre_usuario;
    const tokenCaptcha = captchaToken || recaptcha;

    if (!usuarioLogin || !contrasena) {
      return res.status(400).json({ mensaje: 'usuario y contrasena son obligatorios' });
    }

    // Verifica reCAPTCHA
    if (tokenCaptcha) {
      const captchaOk = await verificarRecaptcha(tokenCaptcha);
      if (!captchaOk) {
        return res.status(400).json({ mensaje: 'reCAPTCHA inválido' });
      }
    }

    const u = await buscarPorUsuarioOCorreo(usuarioLogin);

    if (!u) {
      return res.status(401).json({ mensaje: 'Usuario no encontrado' });
    }

    if (u.estado_usuario && u.estado_usuario !== 'activo') {
      return res.status(403).json({ mensaje: 'Usuario bloqueado' });
    }

    const ok = await bcrypt.compare(contrasena, u.contrasena_encriptada);
    if (!ok) return res.status(401).json({ mensaje: 'Credenciales inválidas' });

    const roles = await obtenerRolesDeUsuario(u.id_usuario);
    const rolesNombres = roles.map(r => r.nombre_rol);

    const token = jwt.sign(
      { sub: u.id_usuario, usr: u.nombre_usuario, roles: rolesNombres },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    const session_id = uuidv4();
    const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').toString().split(',')[0].trim();
    const userAgent = req.headers['user-agent'] || '';

    let nombreNavegador = 'Desconocido';
    if (userAgent) {
      if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) nombreNavegador = 'Chrome';
      else if (userAgent.includes('Firefox')) nombreNavegador = 'Firefox';
      else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) nombreNavegador = 'Safari';
      else if (userAgent.includes('Edg')) nombreNavegador = 'Edge';
      else if (userAgent.includes('Opera')) nombreNavegador = 'Opera';
      else nombreNavegador = userAgent.substring(0, 60);
    }

    await registrarIngresoSesion({
      id_sesion: session_id,
      id_usuario: u.id_usuario,
      ip_origen: ip,
      user_agent: userAgent,
      nombre_navegador: nombreNavegador
    });
    await actualizarUltimoIngreso(u.id_usuario);

    res.json({
      token: token,
      token_jwt: token,
      session_id,
      usuario: {
        id_usuario: u.id_usuario,
        nombre_usuario: u.nombre_usuario,
        nombres: u.nombres_usuario,
        apellidos: u.apellidos_usuario,
        roles: rolesNombres
      }
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error en login' });
  }
}

export async function logout(req, res) {
  try {
    const { session_id } = req.body || {};
    if (session_id) {
      await registrarSalidaSesion({ id_sesion: session_id });
    }
    res.json({ mensaje: 'Sesión cerrada' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error en logout' });
  }
}

export async function me(req, res) {
  try {
    res.json(req.usuario);
  } catch {
    res.status(500).json({ mensaje: 'Error' });
  }
}