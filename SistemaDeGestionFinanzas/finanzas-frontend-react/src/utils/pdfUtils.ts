import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * Genera el PDF del Dashboard con 3 secciones:
 * 1. Saldo por cuentas
 * 2. Ingresos y Gastos por Mes
 * 3. Resumen por Categoría
 */
export function generarPDFDashboard(reportData: any, usuario: string) {
    if (!reportData) return;
    const doc = new jsPDF();

    // Encabezado
    doc.setFontSize(20);
    doc.setTextColor(20, 184, 166);
    doc.text('Reporte General de Finanzas', 14, 20);
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generado: ${new Date().toLocaleString('es-BO')}`, 14, 28);
    doc.text(`Usuario: ${usuario}`, 14, 34);

    // --- Tabla 1: Saldo por cuentas ---
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text('1. Saldo Actual por Cuentas', 14, 44);
    autoTable(doc, {
        startY: 48,
        head: [['Cuenta', 'Tipo', 'Saldo (Bs)']],
        body: (reportData.saldos || []).map((c: any) => [
            c.nombre_cuenta,
            c.tipo_cuenta,
            Number(c.saldo_actual).toLocaleString('es-BO', { minimumFractionDigits: 2 })
        ]),
        theme: 'grid',
        headStyles: { fillColor: [20, 184, 166], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9 }
    });

    // --- Tabla 2: Ingresos y Gastos por Mes ---
    const afterT1 = (doc as any).lastAutoTable?.finalY ?? 60;
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text('2. Ingresos y Gastos por Mes', 14, afterT1 + 10);
    autoTable(doc, {
        startY: afterT1 + 14,
        head: [['Mes', 'Ingresos (Bs)', 'Gastos (Bs)', 'Balance Neto (Bs)']],
        body: (reportData.resumenMensual || []).map((m: any) => [
            m.mes,
            Number(m.total_ingresos).toLocaleString('es-BO', { minimumFractionDigits: 2 }),
            Number(m.total_gastos).toLocaleString('es-BO', { minimumFractionDigits: 2 }),
            Number(m.balance_neto).toLocaleString('es-BO', { minimumFractionDigits: 2 })
        ]),
        theme: 'grid',
        headStyles: { fillColor: [13, 148, 136], textColor: 255, fontStyle: 'bold' },
        columnStyles: {
            1: { textColor: [5, 150, 105] },
            2: { textColor: [220, 38, 38] },
        },
        styles: { fontSize: 9 }
    });

    // --- Tabla 3: Resumen por Categoría ---
    const afterT2 = (doc as any).lastAutoTable?.finalY ?? 120;
    let startCat = afterT2 + 10;
    if (startCat > 250) { doc.addPage(); startCat = 20; }
    doc.setFontSize(12);
    doc.setTextColor(30, 41, 59);
    doc.text('3. Transacciones por Categoría', 14, startCat);
    autoTable(doc, {
        startY: startCat + 4,
        head: [['Categoría', 'Tipo', 'Movimientos', 'Total (Bs)']],
        body: (reportData.resumenCategorias || []).map((c: any) => [
            c.nombre_categoria,
            c.tipo_categoria,
            String(c.total_transacciones),
            Number(c.monto_total).toLocaleString('es-BO', { minimumFractionDigits: 2 })
        ]),
        theme: 'grid',
        headStyles: { fillColor: [51, 65, 85], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 9 }
    });

    doc.save('Reporte_Finanzas.pdf');
}

/**
 * Genera el PDF de transacciones
 */
export function generarPDFTransacciones(transacciones: any[], usuario: string) {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(30, 41, 59);
    doc.text('Historial de Transacciones', 14, 18);
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(`Generado por: ${usuario}  |  Fecha: ${new Date().toLocaleString('es-BO')}`, 14, 25);

    autoTable(doc, {
        startY: 30,
        head: [['Fecha', 'Tipo', 'Monto (Bs)', 'Categoría', 'Cuenta', 'Referencia']],
        body: transacciones.map((t: any) => [
            new Date(t.fecha_transaccion).toLocaleDateString('es-BO'),
            t.tipo_transaccion || t.categoria?.tipo_categoria || '-',
            Number(t.monto_transaccion).toLocaleString('es-BO', { minimumFractionDigits: 2 }),
            t.categoria?.nombre_categoria || '-',
            t.cuenta?.nombre_cuenta || '-',
            t.descripcion_transaccion || '-'
        ]),
        theme: 'striped',
        headStyles: { fillColor: [44, 62, 80], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 8 }
    });

    doc.save('Transacciones_Reporte.pdf');
}
