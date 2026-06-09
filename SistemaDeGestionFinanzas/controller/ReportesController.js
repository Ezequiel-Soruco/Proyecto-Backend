// controller/ReportesController.js
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

import {
  obtenerResumenMensual,
  obtenerResumenMensualRango,
  obtenerSaldosPorCuenta,
  obtenerPorCategoria,
} from '../model/ReportesModel.js';

import { generarPDF } from '../services/pdf.js';

const tiposValidos = new Set(['ingreso', 'gasto']);
const esFecha = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function mesNombre(m) {
  return ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'][m - 1] || String(m);
}

function fmt(n) {
  return new Intl.NumberFormat('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(n || 0));
}

// ====================== JSON para gráficos ======================
export async function getResumenMensual(_req, res) {
  try {
    const rows = await obtenerResumenMensual();
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al obtener resumen mensual' });
  }
}

export async function getSaldosPorCuenta(_req, res) {
  try {
    const rows = await obtenerSaldosPorCuenta();
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al obtener saldos por cuenta' });
  }
}

export async function getPorCategoria(req, res) {
  try {
    const { desde, hasta, tipo } = req.query;
    if (desde && !esFecha(desde)) {
      return res.status(400).json({ mensaje: "desde debe ser 'YYYY-MM-DD'" });
    }
    if (hasta && !esFecha(hasta)) {
      return res.status(400).json({ mensaje: "hasta debe ser 'YYYY-MM-DD'" });
    }
    if (tipo && !tiposValidos.has(String(tipo))) {
      return res.status(400).json({ mensaje: "tipo debe ser 'ingreso' o 'gasto'" });
    }

    const rows = await obtenerPorCategoria({
      desde: desde || undefined,
      hasta: hasta || undefined,
      tipo: tipo || undefined,
    });

    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al obtener totales por categoría' });
  }
}

// ====================== PDF ======================
export async function getPdfResumen(req, res) {
  try {
    const { desde, hasta, tipo } = req.query;
    if (desde && !esFecha(desde)) {
      return res.status(400).json({ mensaje: "desde debe ser 'YYYY-MM-DD'" });
    }
    if (hasta && !esFecha(hasta)) {
      return res.status(400).json({ mensaje: "hasta debe ser 'YYYY-MM-DD'" });
    }
    if (tipo && !tiposValidos.has(String(tipo))) {
      return res.status(400).json({ mensaje: "tipo debe ser 'ingreso' o 'gasto'" });
    }

    const resumenMensual = (desde || hasta)
      ? await obtenerResumenMensualRango({ desde, hasta })
      : await obtenerResumenMensual();

    const saldos = await obtenerSaldosPorCuenta();
    const porCat = await obtenerPorCategoria({ desde, hasta, tipo });

    const totIng = resumenMensual.reduce(
      (a, r) => a + Number(r.monto_total_ingresos || 0),
      0
    );
    const totGas = resumenMensual.reduce(
      (a, r) => a + Number(r.monto_total_gastos || 0),
      0
    );
    const totBal = totIng - totGas;

    const rowsMensual = resumenMensual
      .map((r) => {
        const bal =
          Number(r.monto_total_ingresos || 0) -
          Number(r.monto_total_gastos || 0);
        return `<tr>
          <td>${mesNombre(r.mes)} ${r.anio}</td>
          <td class="ok">${fmt(r.monto_total_ingresos)}</td>
          <td class="warn">${fmt(r.monto_total_gastos)}</td>
          <td>${fmt(bal)}</td>
        </tr>`;
      })
      .join('');

    const rowsSaldos = saldos
      .map(
        (s) =>
          `<tr><td>${s.nombre_cuenta}</td><td>${s.codigo_moneda}</td><td>${fmt(
            s.saldo_actual
          )}</td></tr>`
      )
      .join('');

    const filtroTipoTexto = tipo ? ` (solo ${tipo})` : '';
    const rowsCat = porCat
      .map(
        (c) =>
          `<tr><td>${c.nombre_categoria}</td><td>${c.tipo_categoria}</td><td>${fmt(
            c.monto_total
          )}</td></tr>`
      )
      .join('');

    const labels = resumenMensual
      .map((r) => `${mesNombre(r.mes)} ${String(r.anio).slice(-2)}`)
      .reverse();
    const ingresos = resumenMensual
      .map((r) => Number(r.monto_total_ingresos || 0))
      .reverse();
    const gastos = resumenMensual
      .map((r) => Number(r.monto_total_gastos || 0))
      .reverse();
    const data_json = JSON.stringify({ labels, ingresos, gastos });

    const tplPath = path.resolve(__dirname, '../views/reportes/resumen.html');
    let html = await fs.readFile(tplPath, 'utf8');

    html = html
      .replace('{{titulo}}', 'Reporte financiero — Resumen')
      .replace(
        '{{periodo}}',
        desde || hasta
          ? `Periodo: ${desde || 'inicio'} → ${hasta || 'hoy'}`
          : 'Periodo: global'
      )
      .replace('{{generado_en}}', new Date().toLocaleString('es-BO'))
      .replace('{{kpi_ingresos}}', fmt(totIng))
      .replace('{{kpi_gastos}}', fmt(totGas))
      .replace('{{kpi_balance}}', fmt(totBal))
      .replace(
        '{{tabla_resumen_mensual_rows}}',
        rowsMensual || '<tr><td colspan="4">Sin datos</td></tr>'
      )
      .replace(
        '{{tabla_saldos_rows}}',
        rowsSaldos || '<tr><td colspan="3">Sin datos</td></tr>'
      )
      .replace(
        '{{tabla_categoria_rows}}',
        rowsCat || '<tr><td colspan="3">Sin datos</td></tr>'
      )
      .replace('{{filtro_tipo_texto}}', filtroTipoTexto)
      .replace('{{data_json}}', data_json);

    const pdf = await generarPDF(html, { waitForMs: 300 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      'inline; filename="reporte-resumen.pdf"'
    );
    res.send(pdf);
  } catch (e) {
    console.error(e);
    res.status(500).json({ mensaje: 'Error al generar PDF' });
  }
}
