// model/ReportesModel.js
import { db } from '../config/db.js';

async function queryViewOrFallback(sqlView, sqlFallback, params = []) {
  try {
    const [rows] = await db.query(sqlView, params);
    return rows;
  } catch (e) {
    if (e && (e.errno === 1146 || e.errno === 1356)) {
      const [rows] = await db.query(sqlFallback, params);
      return rows;
    }
    throw e;
  }
}

//Resumen mensual (graficos)
export async function obtenerResumenMensual() {
  const sqlView = `
    SELECT anio, mes, monto_total_ingresos, monto_total_gastos
    FROM vw_resumen_mensual_ingresos_gastos
    ORDER BY anio DESC, mes DESC
  `;
  const sqlFallback = `
    SELECT
      YEAR(t.fecha_transaccion) AS anio,
      MONTH(t.fecha_transaccion) AS mes,
      SUM(CASE WHEN t.tipo_transaccion='ingreso' THEN t.monto_transaccion ELSE 0 END) AS monto_total_ingresos,
      SUM(CASE WHEN t.tipo_transaccion='gasto'  THEN t.monto_transaccion ELSE 0 END) AS monto_total_gastos
    FROM transacciones t
    WHERE t.fecha_eliminacion IS NULL
    GROUP BY YEAR(t.fecha_transaccion), MONTH(t.fecha_transaccion)
    ORDER BY anio DESC, mes DESC
  `;
  return queryViewOrFallback(sqlView, sqlFallback);
}

//Resumen mensual(PDF)
export async function obtenerResumenMensualRango({ desde, hasta } = {}) {
  const where = ['t.fecha_eliminacion IS NULL'];
  const params = [];
  if (desde) { where.push('t.fecha_transaccion >= ?'); params.push(desde); }
  if (hasta) { where.push('t.fecha_transaccion <= ?'); params.push(hasta); }

  const sql = `
    SELECT
      YEAR(t.fecha_transaccion) AS anio,
      MONTH(t.fecha_transaccion) AS mes,
      SUM(CASE WHEN t.tipo_transaccion='ingreso' THEN t.monto_transaccion ELSE 0 END) AS monto_total_ingresos,
      SUM(CASE WHEN t.tipo_transaccion='gasto'  THEN t.monto_transaccion ELSE 0 END) AS monto_total_gastos
    FROM transacciones t
    ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
    GROUP BY YEAR(t.fecha_transaccion), MONTH(t.fecha_transaccion)
    ORDER BY anio DESC, mes DESC
  `;
  const [rows] = await db.query(sql, params);
  return rows;
}

//Saldos por cuenta
export async function obtenerSaldosPorCuenta() {
  const sqlView = `
    SELECT id_cuenta, nombre_cuenta, codigo_moneda, saldo_actual
    FROM vw_saldos_por_cuenta
    ORDER BY nombre_cuenta ASC
  `;
  const sqlFallback = `
    SELECT
      c.id_cuenta,
      c.nombre_cuenta,
      c.codigo_moneda,
      c.saldo_inicial_cuenta
      + COALESCE(SUM(
          CASE
            WHEN t.tipo_transaccion='ingreso' THEN t.monto_transaccion
            WHEN t.tipo_transaccion='gasto'  THEN -t.monto_transaccion
          END
        ),0) AS saldo_actual
    FROM cuentas c
    LEFT JOIN transacciones t
      ON t.id_cuenta = c.id_cuenta
     AND t.fecha_eliminacion IS NULL
    WHERE c.fecha_eliminacion IS NULL
    GROUP BY c.id_cuenta, c.nombre_cuenta, c.codigo_moneda, c.saldo_inicial_cuenta
    ORDER BY c.nombre_cuenta ASC
  `;
  return queryViewOrFallback(sqlView, sqlFallback);
}

//Totales por categoría
export async function obtenerPorCategoria({ desde, hasta, tipo } = {}) {
  const joinFilters = [];
  const params = [];
  if (desde) { joinFilters.push(`t.fecha_transaccion >= ?`); params.push(desde); }
  if (hasta) { joinFilters.push(`t.fecha_transaccion <= ?`); params.push(hasta); }
  if (tipo)  { joinFilters.push(`t.tipo_transaccion = ?`);   params.push(tipo); }
  const joinExtra = joinFilters.length ? ` AND ${joinFilters.join(' AND ')}` : '';

  const sql = `
    SELECT
      cat.id_categoria,
      cat.nombre_categoria,
      cat.tipo_categoria,
      COALESCE(SUM(t.monto_transaccion),0) AS monto_total
    FROM categorias cat
    LEFT JOIN transacciones t
      ON t.id_categoria = cat.id_categoria
     AND t.fecha_eliminacion IS NULL
     ${joinExtra}
    WHERE cat.fecha_eliminacion IS NULL
    GROUP BY cat.id_categoria, cat.nombre_categoria, cat.tipo_categoria
    ORDER BY cat.tipo_categoria ASC, cat.nombre_categoria ASC
  `;
  const [rows] = await db.query(sql, params);
  return rows;
}
