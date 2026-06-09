-- ============================================================
-- INSERTS DE DATOS DE PRUEBA - Sistema de Gestión de Finanzas
-- Fecha: 2026-03-11
-- NOTA: Estos inserts asumen que el backend NestJS ya estuvo
--       corriendo al menos una vez (synchronize:true crea las tablas)
-- ============================================================

-- ============================================================
-- 1. METAS DE AHORRO
-- Estado válido: 'activa' | 'completada' | 'cancelada'
-- ============================================================
INSERT INTO metas_ahorro
(id_usuario, nombre_meta, descripcion, monto_objetivo, monto_actual, fecha_objetivo, estado)
VALUES
(1, 'Viaje a Brasil',   'Ahorro para vacaciones',              5000.00, 1200.00, '2026-12-01', 'activa'),
(2, 'Comprar Laptop',  'Ahorro para nueva laptop de trabajo',  2500.00,  600.00, '2026-08-01', 'activa');


-- ============================================================
-- 2. TOKENS DE RECUPERACIÓN
-- ============================================================
INSERT INTO tokens_recuperacion
(id_usuario, token, fecha_expiracion, usado)
VALUES
(1, CONCAT('token_admin_', UUID()), DATE_ADD(NOW(), INTERVAL 1 DAY), 0),
(2, CONCAT('token_victor_', UUID()), DATE_ADD(NOW(), INTERVAL 1 DAY), 0);


-- ============================================================
-- 3. TRANSFERENCIAS ENTRE CUENTAS
-- Ajustá los nombres de cuenta si son diferentes en tu DB.
-- ============================================================
INSERT INTO transferencias
(referencia_transferencia, id_cuenta_origen, id_cuenta_destino, id_usuario_registro,
 monto_transferencia, descripcion_transferencia, estado_transferencia, fecha_transferencia)
SELECT
    CONCAT('TRF-', UUID()),
    c1.id_cuenta,
    c2.id_cuenta,
    1,
    200.00,
    'Transferencia inicial entre cuentas',
    'completada',
    NOW()
FROM cuentas c1
JOIN cuentas c2
WHERE c1.nombre_cuenta = 'Banco BNB - Cuenta Corriente'
  AND c2.nombre_cuenta = 'Caja Chica Oficina'
LIMIT 1;


-- ============================================================
-- 4. AUDITORÍA DE CAMBIOS
-- Tabla real en TypeORM: auditoria_cambios
-- Columnas: tabla_afectada, accion, registro_id, id_usuario,
--           valores_anteriores, valores_nuevos
-- Acciones válidas: 'CREAR' | 'EDITAR' | 'ELIMINAR'
-- ============================================================
INSERT INTO auditoria_cambios
(tabla_afectada, accion, registro_id, id_usuario, valores_anteriores, valores_nuevos)
VALUES
('usuarios', 'CREAR', 1, 1, NULL, '{"usuario": "admin"}'),
('usuarios', 'CREAR', 2, 1, NULL, '{"usuario": "victor"}');


-- ============================================================
-- 5. AUDITORÍA DE ACCESOS
-- id_sesion es VARCHAR(36) UUID, no hace FK a sesiones
-- Evento válido: 'ingreso' | 'salida' | 'intento_fallido'
-- ============================================================
INSERT INTO auditoria_accesos
(id_usuario, id_sesion, direccion_ip, nombre_navegador, agente_usuario, evento, fecha_hora_evento)
VALUES
(1, UUID(), '192.168.1.10', 'Chrome',  'Mozilla/5.0 Chrome',  'ingreso', NOW()),
(2, UUID(), '192.168.1.12', 'Firefox', 'Mozilla/5.0 Firefox', 'ingreso', NOW());


-- ============================================================
-- 6. PRESUPUESTOS
-- OJO: La tabla NO usa nombre_presupuesto/monto_total/fecha_inicio/fecha_fin.
-- El esquema real del sistema es:
--   id_categoria  -> FK a categorias (debe existir)
--   id_usuario    -> FK a usuarios
--   mes_anio      -> CHAR(7) formato 'YYYY-MM'
--   monto_limite  -> DECIMAL(14,2)
--   estado        -> 'activo' | 'cerrado'
--   descripcion   -> VARCHAR(255) opcional
--
-- Primero verificamos qué categorías de tipo 'gasto' existen:
--   SELECT id_categoria, nombre_categoria FROM categorias WHERE tipo_categoria='gasto';
--
-- Usamos las categorías de gasto insertadas en el seed original:
--   Sueldos (id_categoria = 3)
--   Alquiler (id_categoria = 4)
-- ============================================================
INSERT INTO presupuestos
(id_categoria, id_usuario, mes_anio, monto_limite, estado, descripcion)
VALUES
(3, 1, '2026-03', 1500.00, 'activo', 'Presupuesto Mensual Hogar - Sueldos'),
(4, 2, '2026-03', 1000.00, 'activo', 'Presupuesto Personal - Alquiler');
