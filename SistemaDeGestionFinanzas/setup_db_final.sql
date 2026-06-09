SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS vw_saldos_por_cuenta;
DROP VIEW IF EXISTS vw_resumen_mensual_ingresos_gastos;
DROP VIEW IF EXISTS vw_resumen_transacciones_por_categoria;

DROP PROCEDURE IF EXISTS sp_registrar_ingreso_sesion;
DROP PROCEDURE IF EXISTS sp_registrar_salida_sesion;
DROP PROCEDURE IF EXISTS sp_transaccion_eliminacion_logica;
DROP PROCEDURE IF EXISTS sp_transferencia_registrar;

DROP TRIGGER IF EXISTS trg_transacciones_bi_tipo;
DROP TRIGGER IF EXISTS trg_transacciones_bu_tipo;
DROP TRIGGER IF EXISTS trg_transferencias_bi_validacion;

DROP TABLE IF EXISTS auditoria_movimientos;
DROP TABLE IF EXISTS transferencias;
DROP TABLE IF EXISTS tokens_recuperacion;
DROP TABLE IF EXISTS auditoria_accesos;
DROP TABLE IF EXISTS roles_permisos;
DROP TABLE IF EXISTS permisos;
DROP TABLE IF EXISTS usuarios_roles;
DROP TABLE IF EXISTS sesiones;
DROP TABLE IF EXISTS transacciones;
DROP TABLE IF EXISTS categorias;
DROP TABLE IF EXISTS cuentas;
DROP TABLE IF EXISTS usuarios;
DROP TABLE IF EXISTS roles;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE roles (
  id_rol               BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre_rol           VARCHAR(50) NOT NULL UNIQUE,
  descripcion_rol      VARCHAR(255) NULL,
  fecha_creacion       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_eliminacion    DATETIME NULL
) ENGINE=InnoDB;

CREATE TABLE usuarios (
  id_usuario                       BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombres_usuario                  VARCHAR(80) NOT NULL,
  apellidos_usuario                VARCHAR(80) NOT NULL,
  correo_electronico               VARCHAR(120) NOT NULL UNIQUE,
  nombre_usuario                   VARCHAR(40) NOT NULL UNIQUE,
  contrasena_encriptada            VARCHAR(255) NOT NULL,
  nivel_seguridad_contrasena       ENUM('débil','intermedio','fuerte') NOT NULL,
  estado_usuario                   ENUM('activo','bloqueado','inactivo') NOT NULL DEFAULT 'activo',
  fecha_ultimo_ingreso             DATETIME NULL,
  intentos_fallidos                INT NOT NULL DEFAULT 0,
  requiere_cambio_contrasena       TINYINT(1) NOT NULL DEFAULT 0,
  captcha_habilitado               TINYINT(1) NOT NULL DEFAULT 1,
  fecha_creacion                   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_eliminacion                DATETIME NULL,
  id_usuario_elimino               BIGINT UNSIGNED NULL
) ENGINE=InnoDB;

CREATE TABLE usuarios_roles (
  id_usuario           BIGINT UNSIGNED NOT NULL,
  id_rol               BIGINT UNSIGNED NOT NULL,
  fecha_asignacion     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  activo               TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id_usuario, id_rol),
  CONSTRAINT fk_ur_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario),
  CONSTRAINT fk_ur_rol FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
) ENGINE=InnoDB;

CREATE TABLE permisos (
  id_permiso            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre_permiso        VARCHAR(80) NOT NULL UNIQUE,
  descripcion_permiso   VARCHAR(255) NULL,
  fecha_creacion        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE roles_permisos (
  id_rol                BIGINT UNSIGNED NOT NULL,
  id_permiso            BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (id_rol, id_permiso),
  CONSTRAINT fk_rp_rol FOREIGN KEY (id_rol) REFERENCES roles(id_rol),
  CONSTRAINT fk_rp_permiso FOREIGN KEY (id_permiso) REFERENCES permisos(id_permiso)
) ENGINE=InnoDB;

CREATE TABLE sesiones (
  id_sesion             CHAR(36) PRIMARY KEY,
  id_usuario            BIGINT UNSIGNED NOT NULL,
  direccion_ip          VARCHAR(45) NOT NULL,
  nombre_navegador      VARCHAR(60) NOT NULL,
  agente_usuario        VARCHAR(255) NOT NULL,
  fecha_hora_ingreso    DATETIME NOT NULL,
  fecha_hora_salida     DATETIME NULL,
  fecha_creacion        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_ses_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE auditoria_accesos (
  id_auditoria_acceso   BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  id_usuario            BIGINT UNSIGNED NOT NULL,
  id_sesion             CHAR(36) NOT NULL,
  direccion_ip          VARCHAR(45) NOT NULL,
  nombre_navegador      VARCHAR(80) NOT NULL,
  agente_usuario        VARCHAR(255) NOT NULL,
  evento                ENUM('ingreso','salida','intento_fallido') NOT NULL,
  fecha_hora_evento     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_aa_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE tokens_recuperacion (
  id_token              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  id_usuario            BIGINT UNSIGNED NOT NULL,
  token                 VARCHAR(255) NOT NULL UNIQUE,
  fecha_expiracion      DATETIME NOT NULL,
  usado                 TINYINT(1) NOT NULL DEFAULT 0,
  fecha_creacion        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_tr_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE cuentas (
  id_cuenta                 BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  id_usuario_propietario    BIGINT UNSIGNED NULL,
  numero_cuenta             VARCHAR(30) NULL UNIQUE,
  nombre_cuenta             VARCHAR(80) NOT NULL,
  tipo_cuenta               ENUM('banco','caja','otro','ahorro','corriente') NOT NULL DEFAULT 'otro',
  codigo_moneda             CHAR(3) NOT NULL DEFAULT 'BOB',
  saldo_inicial_cuenta      DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  estado_cuenta             ENUM('activa','bloqueada','cerrada') NOT NULL DEFAULT 'activa',
  fecha_creacion            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_eliminacion         DATETIME NULL,
  id_usuario_elimino        BIGINT UNSIGNED NULL,
  CONSTRAINT fk_cuenta_usuario_propietario FOREIGN KEY (id_usuario_propietario) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE categorias (
  id_categoria              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  nombre_categoria          VARCHAR(80) NOT NULL,
  tipo_categoria            ENUM('ingreso','gasto') NOT NULL,
  color_hex_categoria       CHAR(7) NOT NULL DEFAULT '#999999',
  fecha_creacion            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_eliminacion         DATETIME NULL,
  id_usuario_elimino        BIGINT UNSIGNED NULL,
  UNIQUE KEY uq_categoria_nombre_tipo (nombre_categoria, tipo_categoria)
) ENGINE=InnoDB;

CREATE TABLE transacciones (
  id_transaccion            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  referencia_transaccion    VARCHAR(50) NOT NULL UNIQUE,
  id_cuenta                 BIGINT UNSIGNED NOT NULL,
  id_categoria              BIGINT UNSIGNED NOT NULL,
  id_usuario_registro       BIGINT UNSIGNED NOT NULL,
  fecha_transaccion         DATETIME NOT NULL,
  descripcion_transaccion   VARCHAR(255) NULL,
  monto_transaccion         DECIMAL(14,2) NOT NULL,
  tipo_transaccion          ENUM('ingreso','gasto') NOT NULL,
  estado_transaccion        ENUM('pendiente','confirmada','anulada') NOT NULL DEFAULT 'confirmada',
  url_comprobante           VARCHAR(255) NULL,
  observaciones             VARCHAR(255) NULL,
  fecha_creacion            DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_eliminacion         DATETIME NULL,
  id_usuario_elimino        BIGINT UNSIGNED NULL,
  CONSTRAINT chk_monto_transaccion_positivo CHECK (monto_transaccion > 0),
  CONSTRAINT fk_t_cuenta FOREIGN KEY (id_cuenta) REFERENCES cuentas(id_cuenta),
  CONSTRAINT fk_t_categoria FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria),
  CONSTRAINT fk_t_usuario FOREIGN KEY (id_usuario_registro) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE transferencias (
  id_transferencia            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  referencia_transferencia    VARCHAR(50) NOT NULL UNIQUE,
  id_cuenta_origen            BIGINT UNSIGNED NOT NULL,
  id_cuenta_destino           BIGINT UNSIGNED NOT NULL,
  id_usuario_registro         BIGINT UNSIGNED NOT NULL,
  monto_transferencia         DECIMAL(14,2) NOT NULL,
  descripcion_transferencia   VARCHAR(255) NULL,
  estado_transferencia        ENUM('pendiente','completada','anulada') NOT NULL DEFAULT 'completada',
  fecha_transferencia         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_creacion              DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_eliminacion           DATETIME NULL,
  id_usuario_elimino          BIGINT UNSIGNED NULL,
  CONSTRAINT chk_monto_transferencia_positivo CHECK (monto_transferencia > 0),
  CONSTRAINT fk_tr_cuenta_origen FOREIGN KEY (id_cuenta_origen) REFERENCES cuentas(id_cuenta),
  CONSTRAINT fk_tr_cuenta_destino FOREIGN KEY (id_cuenta_destino) REFERENCES cuentas(id_cuenta),
  CONSTRAINT fk_tr_usuario_registro FOREIGN KEY (id_usuario_registro) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE TABLE auditoria_movimientos (
  id_auditoria_movimiento  BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  tabla_afectada           VARCHAR(80) NOT NULL,
  id_registro_afectado     BIGINT UNSIGNED NOT NULL,
  accion                   ENUM('INSERT','UPDATE','DELETE_LOGICO') NOT NULL,
  id_usuario_accion        BIGINT UNSIGNED NOT NULL,
  valor_anterior           JSON NULL,
  valor_nuevo              JSON NULL,
  fecha_accion             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_am_usuario FOREIGN KEY (id_usuario_accion) REFERENCES usuarios(id_usuario)
) ENGINE=InnoDB;

CREATE OR REPLACE VIEW vw_resumen_mensual_ingresos_gastos AS
SELECT
  YEAR(t.fecha_transaccion) AS anio,
  MONTH(t.fecha_transaccion) AS mes,
  SUM(CASE WHEN t.tipo_transaccion = 'ingreso' AND t.estado_transaccion = 'confirmada' THEN t.monto_transaccion ELSE 0 END) AS monto_total_ingresos,
  SUM(CASE WHEN t.tipo_transaccion = 'gasto' AND t.estado_transaccion = 'confirmada' THEN t.monto_transaccion ELSE 0 END) AS monto_total_gastos,
  SUM(CASE WHEN t.tipo_transaccion = 'ingreso' AND t.estado_transaccion = 'confirmada' THEN t.monto_transaccion ELSE 0 END) - SUM(CASE WHEN t.tipo_transaccion = 'gasto' AND t.estado_transaccion = 'confirmada' THEN t.monto_transaccion ELSE 0 END) AS balance_neto
FROM transacciones t
WHERE t.fecha_eliminacion IS NULL
GROUP BY YEAR(t.fecha_transaccion), MONTH(t.fecha_transaccion)
ORDER BY anio DESC, mes DESC;

CREATE OR REPLACE VIEW vw_saldos_por_cuenta AS
SELECT
  c.id_cuenta,
  c.numero_cuenta,
  c.nombre_cuenta,
  c.codigo_moneda,
  c.estado_cuenta,
  c.saldo_inicial_cuenta +
  COALESCE(
    SUM(
      CASE
        WHEN t.tipo_transaccion = 'ingreso' AND t.estado_transaccion = 'confirmada' THEN t.monto_transaccion
        WHEN t.tipo_transaccion = 'gasto' AND t.estado_transaccion = 'confirmada' THEN -t.monto_transaccion
        ELSE 0
      END
    ),
    0
  ) AS saldo_actual
FROM cuentas c
LEFT JOIN transacciones t
  ON t.id_cuenta = c.id_cuenta
 AND t.fecha_eliminacion IS NULL
WHERE c.fecha_eliminacion IS NULL
GROUP BY
  c.id_cuenta,
  c.numero_cuenta,
  c.nombre_cuenta,
  c.codigo_moneda,
  c.estado_cuenta,
  c.saldo_inicial_cuenta;

CREATE OR REPLACE VIEW vw_resumen_transacciones_por_categoria AS
SELECT
  c.id_categoria,
  c.nombre_categoria,
  c.tipo_categoria,
  COUNT(t.id_transaccion) AS total_transacciones,
  COALESCE(SUM(t.monto_transaccion), 0) AS monto_total
FROM categorias c
LEFT JOIN transacciones t
  ON t.id_categoria = c.id_categoria
 AND t.fecha_eliminacion IS NULL
 AND t.estado_transaccion = 'confirmada'
WHERE c.fecha_eliminacion IS NULL
GROUP BY c.id_categoria, c.nombre_categoria, c.tipo_categoria;

INSERT INTO categorias (nombre_categoria, tipo_categoria, color_hex_categoria) VALUES
('Ventas', 'ingreso', '#22c55e'),
('Servicios', 'ingreso', '#16a34a'),
('Sueldos', 'gasto', '#ef4444'),
('Alquiler', 'gasto', '#f43f5e'),
('Servicios Básicos', 'gasto', '#eab308');

INSERT INTO usuarios
(
  nombres_usuario,
  apellidos_usuario,
  correo_electronico,
  nombre_usuario,
  contrasena_encriptada,
  nivel_seguridad_contrasena,
  estado_usuario
)
VALUES
(
  'Admin',
  'Principal',
  'admin@miapp.com',
  'admin',
  '$2b$12$QwErTyUiOpAsDfGhJkLzOeH1c2h3k4l5m6n7o8p9q0r1s2t3u4v5w',
  'fuerte',
  'activo'
);

INSERT INTO cuentas
(
  id_usuario_propietario,
  numero_cuenta,
  nombre_cuenta,
  tipo_cuenta,
  codigo_moneda,
  saldo_inicial_cuenta,
  estado_cuenta
)
SELECT id_usuario, 'CTA-0001', 'Banco BNB', 'corriente', 'BOB', 10000.00, 'activa'
FROM usuarios LIMIT 1;
