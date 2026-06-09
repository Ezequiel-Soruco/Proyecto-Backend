-- =========================================================
-- 1) ROLES
-- =========================================================
INSERT IGNORE INTO roles (nombre_rol, descripcion_rol) VALUES
('Administrador', 'Acceso total al sistema'),
('Analista', 'Puede ver reportes y gráficos'),
('Cajero', 'Registra transacciones y transferencias');

-- =========================================================
-- 2) PERMISOS
-- =========================================================
INSERT IGNORE INTO permisos (nombre_permiso, descripcion_permiso) VALUES
('crear_usuario', 'Permite crear usuarios'),
('editar_usuario', 'Permite editar usuarios'),
('eliminar_usuario', 'Permite eliminación lógica de usuarios'),
('ver_usuarios', 'Permite listar usuarios'),
('registrar_transaccion', 'Permite registrar transacciones'),
('eliminar_transaccion', 'Permite eliminación lógica de transacciones'),
('registrar_transferencia', 'Permite registrar transferencias entre cuentas'),
('ver_reportes', 'Permite ver reportes'),
('exportar_pdf', 'Permite exportar reportes en PDF'),
('ver_dashboard', 'Permite ver gráficos y dashboard'),
('administrar_roles', 'Permite gestionar roles y permisos');

-- =========================================================
-- 3) ROLES_PERMISOS
-- =========================================================

-- Administrador: todos los permisos
INSERT IGNORE INTO roles_permisos (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM roles r
CROSS JOIN permisos p
WHERE r.nombre_rol = 'Administrador';

-- Analista: reportes y visualización
INSERT IGNORE INTO roles_permisos (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM roles r
JOIN permisos p
  ON p.nombre_permiso IN (
    'ver_reportes',
    'exportar_pdf',
    'ver_dashboard',
    'ver_usuarios'
  )
WHERE r.nombre_rol = 'Analista';

-- Cajero: operaciones financieras
INSERT IGNORE INTO roles_permisos (id_rol, id_permiso)
SELECT r.id_rol, p.id_permiso
FROM roles r
JOIN permisos p
  ON p.nombre_permiso IN (
    'registrar_transaccion',
    'eliminar_transaccion',
    'registrar_transferencia',
    'ver_reportes'
  )
WHERE r.nombre_rol = 'Cajero';
-- =========================================================
-- 4) USUARIOS_ROLES
-- =========================================================

-- Admin => Administrador
INSERT IGNORE INTO usuarios_roles (id_usuario, id_rol)
SELECT u.id_usuario, r.id_rol
FROM usuarios u
JOIN roles r
WHERE u.nombre_usuario = 'admin'
  AND r.nombre_rol = 'Administrador';

-- Victor => Cajero
INSERT IGNORE INTO usuarios_roles (id_usuario, id_rol)
SELECT u.id_usuario, r.id_rol
FROM usuarios u
JOIN roles r
WHERE u.nombre_usuario = 'victor'
  AND r.nombre_rol = 'Cajero';
