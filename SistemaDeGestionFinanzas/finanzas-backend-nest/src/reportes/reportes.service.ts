import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Injectable()
export class ReportesService {
    constructor(private dataSource: DataSource) { }

    async getBalance() {
        // Saldos por cuenta (sin depender de vistas)
        const saldos = await this.dataSource.query(`
            SELECT 
                c.id_cuenta,
                c.nombre_cuenta,
                c.tipo_cuenta,
                CAST(
                    COALESCE(c.saldo_inicial_cuenta, 0) +
                    COALESCE(SUM(
                        CASE WHEN t.tipo_transaccion = 'ingreso' THEN t.monto_transaccion
                             WHEN t.tipo_transaccion = 'gasto'   THEN -t.monto_transaccion
                             ELSE 0 END
                    ), 0)
                AS DECIMAL(14,2)) AS saldo_actual
            FROM cuentas c
            LEFT JOIN transacciones t 
                ON t.id_cuenta = c.id_cuenta 
                AND t.fecha_eliminacion IS NULL 
                AND t.estado_transaccion = 'confirmada'
            WHERE c.fecha_eliminacion IS NULL
            GROUP BY c.id_cuenta, c.nombre_cuenta, c.tipo_cuenta, c.saldo_inicial_cuenta
            ORDER BY c.id_cuenta ASC
        `);

        // Resumen mensual: ingresos y gastos por mes
        const resumenMensual = await this.dataSource.query(`
            SELECT
                DATE_FORMAT(t.fecha_transaccion, '%Y-%m') AS mes,
                CAST(SUM(CASE WHEN t.tipo_transaccion = 'ingreso' THEN t.monto_transaccion ELSE 0 END) AS DECIMAL(14,2)) AS total_ingresos,
                CAST(SUM(CASE WHEN t.tipo_transaccion = 'gasto'   THEN t.monto_transaccion ELSE 0 END) AS DECIMAL(14,2)) AS total_gastos,
                CAST(SUM(CASE WHEN t.tipo_transaccion = 'ingreso' THEN t.monto_transaccion
                              WHEN t.tipo_transaccion = 'gasto'   THEN -t.monto_transaccion
                              ELSE 0 END) AS DECIMAL(14,2)) AS balance_neto
            FROM transacciones t
            WHERE t.fecha_eliminacion IS NULL 
              AND t.estado_transaccion = 'confirmada'
            GROUP BY DATE_FORMAT(t.fecha_transaccion, '%Y-%m')
            ORDER BY mes ASC
            LIMIT 12
        `);

        // Resumen por categorías
        const resumenCategorias = await this.dataSource.query(`
            SELECT
                cat.nombre_categoria,
                cat.tipo_categoria,
                COUNT(t.id_transaccion) AS total_transacciones,
                CAST(COALESCE(SUM(t.monto_transaccion), 0) AS DECIMAL(14,2)) AS monto_total
            FROM categorias cat
            LEFT JOIN transacciones t 
                ON t.id_categoria = cat.id_categoria 
                AND t.fecha_eliminacion IS NULL 
                AND t.estado_transaccion = 'confirmada'
            WHERE cat.fecha_eliminacion IS NULL
            GROUP BY cat.id_categoria, cat.nombre_categoria, cat.tipo_categoria
            ORDER BY monto_total DESC
        `);

        return { saldos, resumenMensual, resumenCategorias };
    }
}
