import jwt from 'jsonwebtoken';
import { obtenerRolesDeUsuario } from '../model/UsuariosModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';

// ------------------------
//  MIDDLEWARE DE LOGIN
// ------------------------
export function requireAuth(req, res, next) {
  try {
    const h = req.headers.authorization || '';
    const [scheme, token] = h.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ mensaje: 'No autenticado' });
    }

    const payload = jwt.verify(token, JWT_SECRET);

    req.usuario = {
      id_usuario: payload.sub,
      nombre_usuario: payload.usr,
    };

    next();
  } catch {
    return res.status(401).json({ mensaje: 'Token inválido o expirado' });
  }
}

// ------------------------
//  VERIFICAR ROLES
// ------------------------
export function requireRole(...rolesPermitidos) {
  return async (req, res, next) => {
    try {
      if (!req.usuario)
        return res.status(401).json({ mensaje: 'No autenticado' });

      // OBTENER ROLES DESDE LA BD
      const rolesBD = await obtenerRolesDeUsuario(req.usuario.id_usuario);
      const roles = rolesBD.map(r => r.nombre_rol);

      // ¿TIENE UNO DE LOS ROLES PERMITIDOS?
      const ok = roles.some(r => rolesPermitidos.includes(r));

      if (!ok)
        return res.status(403).json({ mensaje: 'Sin permisos' });

      next();
    } catch (e) {
      console.error('Error verificando rol:', e);
      res.status(500).json({ mensaje: 'Error verificando permisos' });
    }
  };
}
