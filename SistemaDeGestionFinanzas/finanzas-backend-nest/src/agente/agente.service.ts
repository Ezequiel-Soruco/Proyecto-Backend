import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectEntityManager } from '@nestjs/typeorm';
import { EntityManager } from 'typeorm';

// ─── Tipos ────────────────────────────────────────────────────────────────────
type Intent =
    | 'BIENVENIDA'
    | 'SALDO'
    | 'INGRESOS'
    | 'GASTOS'
    | 'RESUMEN'
    | 'CATEGORIAS'
    | 'CUENTAS'
    | 'METAS'
    | 'PRESUPUESTOS'
    | 'CONSEJO'
    | 'AGRADECIMIENTO'
    | 'UNKNOWN';

type Periodo = 'MES' | 'ANIO';

// ─── Motor de Intenciones ─────────────────────────────────────────────────────
const INTENCIONES: Record<Intent, string[]> = {
    BIENVENIDA: [
        'hola', 'buenas', 'buenos dias', 'buenos dias', 'buenas tardes',
        'buenas noches', 'hey', 'saludos', 'ey', 'hi', 'que tal',
        'como estas', 'como estas', 'que hay',
    ],
    SALDO: [
        'saldo', 'balance', 'cuanto tengo', 'dinero tengo', 'dinero disponible',
        'disponible', 'me queda', 'tengo disponible', 'cuanto me queda',
        'plata tengo', 'cuanta plata', 'plata disponible', 'mi dinero',
        'estado de cuenta', 'cuanta guita', 'cuanto hay', 'plata queda',
        'efectivo tengo', 'neto', 'saldo total', 'saldo actual',
    ],
    INGRESOS: [
        'ingreso', 'ingresos', 'gane', 'cuanto gane', 'ganancias', 'ganancia',
        'entradas', 'cobre', 'sueldo', 'salario', 'pago recibido', 'pagos recibidos',
        'dinero que entro', 'plata que entro', 'recibi', 'cuanto recibi',
        'ventas', 'comisiones', 'cuanto me pagaron', 'cuanto genere',
        'ingrese', 'mis ganancias', 'mis ingresos', 'lo que gane',
        'dinero recibido', 'ingresos totales',
    ],
    GASTOS: [
        'gasto', 'gastos', 'gaste', 'cuanto gaste', 'egresos', 'egreso', 'gastado',
        'plata que salio', 'dinero que salio', 'cuanto se fue', 'en que gaste',
        'donde gaste', 'mis gastos', 'mis egresos', 'cuanto gasto', 'salidas',
        'cuanto he gastado', 'lo que gaste', 'gastos del mes', 'gastos del ano',
        'mis gastos mensuales', 'cuanto pague', 'lo que pague', 'pagos realizados',
        'gastos totales', 'total gastado', 'total de gastos',
    ],
    RESUMEN: [
        'resumen', 'reporte', 'informe', 'panorama', 'overview', 'general',
        'como voy', 'como estoy', 'situacion', 'mis finanzas', 'mis numeros',
        'estado financiero', 'resumen mensual', 'resumen anual',
        'como van mis finanzas', 'dame un resumen', 'cuentame todo',
        'todo sobre mis finanzas', 'balance general', 'que tal voy',
        'como me fue', 'que tal me fue',
    ],
    CATEGORIAS: [
        'categoria', 'categorias', 'top', 'mayor gasto', 'mayores gastos',
        'donde gasto mas', 'en que gasto mas', 'en que me voy la plata',
        'en que se va el dinero', 'que categoria', 'mas gasto', 'en que se va',
        'donde se va la plata', 'donde se va mi dinero', 'por rubro',
        'desglose', 'clasificacion',
    ],
    CUENTAS: [
        'cuenta', 'cuentas', 'mis cuentas', 'mis bancos', 'banco', 'bancos',
        'cuenta bancaria', 'cuentas bancarias', 'mis billeteras', 'billetera',
        'wallet', 'cuantas cuentas', 'lista de cuentas', 'que cuentas tengo',
        'caja de ahorro', 'cuenta corriente', 'que bancos tengo',
    ],
    METAS: [
        'meta', 'metas', 'meta de ahorro', 'metas de ahorro', 'objetivo',
        'objetivos', 'mis objetivos', 'mis metas', 'ahorro', 'ahorros',
        'estoy ahorrando', 'cuanto he ahorrado', 'cuanto ahorre',
        'progreso de ahorro', 'para que estoy ahorrando', 'cuanto me falta',
        'mis planes', 'planes de ahorro', 'metas financieras',
    ],
    PRESUPUESTOS: [
        'presupuesto', 'presupuestos', 'limite', 'budget', 'mi presupuesto',
        'mis presupuestos', 'cuanto tengo de presupuesto', 'limite de gasto',
        'me pase del presupuesto', 'cuanto me queda de presupuesto',
        'estoy dentro del presupuesto', 'como voy con el presupuesto',
        'control de gastos', 'tengo presupuesto', 'mis limites',
    ],
    CONSEJO: [
        'consejo', 'consejos', 'tip', 'tips', 'recomendacion', 'recomendaciones',
        'ayuda', 'ayudame', 'que hago', 'como ahorro mas', 'como mejorar',
        'que me recomiendas', 'que deberia hacer', 'dame un consejo',
        'como gasto menos', 'como gastar menos', 'analiza mis finanzas',
        'analisis', 'como administro', 'orientacion', 'sugerencia', 'sugerencias',
        'que me sugieres',
    ],
    AGRADECIMIENTO: [
        'gracias', 'muchas gracias', 'thank you', 'thanks', 'genial', 'perfecto',
        'excelente', 'buenisimo', 'que bueno', 'muy bien', 'ok', 'okey', 'super',
        'increible', 'chevere', 'bacano', 'brutal', 'nice', 'todo bien', 'entendido',
    ],
    UNKNOWN: [],
};

const SENALES_ANUAL = [
    'ano', 'anual', 'anuales', 'del ano', 'este ano', 'todo el ano',
    'ano completo', 'ano entero', '2024', '2025', '2026',
    'doce meses', 'total del ano', 'totales anuales', 'total anual', 'ano en curso',
];

const SENALES_MENSUAL = [
    'mes', 'mensual', 'este mes', 'del mes', 'mes actual',
    'durante el mes', 'en el mes', 'mes en curso', 'el mes',
];

@Injectable()
export class AgenteService {
    constructor(
        @InjectEntityManager() private readonly entityManager: EntityManager,
    ) { }

    // ─── Clasificador de intención por scoring ────────────────────────────────
    private clasificarIntencion(texto: string): Intent {
        const t = this.normalizar(texto);
        let mejorIntent: Intent = 'UNKNOWN';
        let mejorScore = 0;

        for (const [intent, senales] of Object.entries(INTENCIONES) as [Intent, string[]][]) {
            if (intent === 'UNKNOWN') continue;
            let score = 0;
            for (const senal of senales) {
                if (t.includes(senal)) {
                    score += senal.split(' ').length > 1 ? 3 : 1;
                }
            }
            if (score > mejorScore) {
                mejorScore = score;
                mejorIntent = intent;
            }
        }
        return mejorIntent;
    }

    // ─── Detectar periodo ─────────────────────────────────────────────────────
    private detectarPeriodo(texto: string): Periodo {
        const t = this.normalizar(texto);
        let scoreAnual = 0;
        let scoreMensual = 0;
        for (const s of SENALES_ANUAL) {
            if (t.includes(s)) scoreAnual += s.split(' ').length;
        }
        for (const s of SENALES_MENSUAL) {
            if (t.includes(s)) scoreMensual += s.split(' ').length;
        }
        return scoreAnual > scoreMensual ? 'ANIO' : 'MES';
    }

    // ─── Normalizar texto (quitar tildes, puntuación, minúsculas) ─────────────
    private normalizar(texto: string): string {
        return texto
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[¿?¡!.,;:]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
    }

    // ─── Procesamiento principal ──────────────────────────────────────────────
    async procesarMensaje(idUsuario: number, mensaje: string): Promise<string> {
        try {
            const intent  = this.clasificarIntencion(mensaje);
            const periodo = this.detectarPeriodo(mensaje);
            const anio    = new Date().getFullYear();
            const mes     = this.getNombreMes();

            switch (intent) {
                case 'BIENVENIDA':     return this.respBienvenida();
                case 'SALDO':          return await this.respSaldo(idUsuario, anio);
                case 'INGRESOS':       return await this.respIngresos(idUsuario, periodo, mes, anio);
                case 'GASTOS':         return await this.respGastos(idUsuario, periodo, mes, anio);
                case 'RESUMEN':        return await this.respResumen(idUsuario, periodo, mes, anio);
                case 'CATEGORIAS':     return await this.respCategorias(idUsuario, periodo, mes, anio);
                case 'CUENTAS':        return await this.respCuentas(idUsuario);
                case 'METAS':          return await this.respMetas(idUsuario);
                case 'PRESUPUESTOS':   return await this.respPresupuestos(idUsuario);
                case 'CONSEJO':        return await this.respConsejo(idUsuario, mes, anio);
                case 'AGRADECIMIENTO': return '¡Con mucho gusto! 😊 Estoy aquí cuando me necesites. ¿Hay algo más que quieras consultar?';
                default:               return this.respDefault();
            }
        } catch (error) {
            console.error('Error en el agente:', error);
            throw new InternalServerErrorException('No se pudo procesar el mensaje con el agente');
        }
    }

    // ─── RESPUESTA: BIENVENIDA ────────────────────────────────────────────────
    private respBienvenida(): string {
        const saludos = ['¡Hola!', '¡Buenas!', '¡Hola, qué gusto!'];
        const s = saludos[Math.floor(Math.random() * saludos.length)];
        return `${s} 👋 Soy tu **asistente financiero IA**.\n\nPuedes preguntarme en tus propias palabras, por ejemplo:\n- *"¿cuánto gané este mes?"*\n- *"¿en qué se va mi plata?"*\n- *"¿cómo van mis finanzas?"*\n- *"dame un consejo"*\n\n¿Sobre qué te gustaría saber hoy?`;
    }

    // ─── RESPUESTA: SALDO ─────────────────────────────────────────────────────
    private async respSaldo(idUsuario: number, anio: number): Promise<string> {
        const actual  = await this.getDatosAnio(idUsuario, anio);
        const anterior = await this.getDatosAnio(idUsuario, anio - 1);

        const saldoActual   = actual.ingresos - actual.gastos;
        const saldoAnterior = anterior.ingresos - anterior.gastos;
        const emoji         = saldoActual >= 0 ? '💚' : '🔴';

        let justif = '';

        if (anterior.ingresos > 0 || anterior.gastos > 0) {
            const diff = saldoActual - saldoAnterior;
            const pct  = saldoAnterior !== 0 ? Math.abs(Math.round((diff / Math.abs(saldoAnterior)) * 100)) : null;
            if (diff > 0) {
                justif = `\n\n📈 *Mejoraste tu saldo respecto al año ${anio - 1}* — tienes Bs. ${diff.toFixed(2)} más${pct !== null ? ` (${pct}% de incremento)` : ''}.`;
            } else if (diff < 0) {
                justif = `\n\n📉 *Tu saldo bajó respecto al año ${anio - 1}* — tienes Bs. ${Math.abs(diff).toFixed(2)} menos${pct !== null ? ` (${pct}% de caída)` : ''}.`;
            } else {
                justif = `\n\n↔️ *Tu saldo es similar al del año ${anio - 1}.*`;
            }
        }

        // Principal fuente de ingreso
        const topIngreso = await this.getTopCategoria(idUsuario, 'ingreso', 'ANIO');
        const topGasto   = await this.getTopCategoria(idUsuario, 'gasto',   'ANIO');
        let detalle = '';
        if (topIngreso) detalle += `\n- 💰 Mayor fuente de ingresos: **${topIngreso.nombre}** (Bs. ${topIngreso.monto})`;
        if (topGasto)   detalle += `\n- 🛒 Mayor categoría de gasto: **${topGasto.nombre}** (Bs. ${topGasto.monto})`;

        return `💰 Tu **saldo neto del ${anio}** es:\n\n${emoji} **Bs. ${saldoActual.toFixed(2)}**\n\n- 📈 Ingresos: Bs. ${actual.ingresos.toFixed(2)}\n- 📉 Gastos: Bs. ${actual.gastos.toFixed(2)}${detalle}${justif}`;
    }

    // ─── RESPUESTA: INGRESOS ──────────────────────────────────────────────────
    private async respIngresos(idUsuario: number, periodo: Periodo, mes: string, anio: number): Promise<string> {
        if (periodo === 'ANIO') {
            const actual   = await this.getDatosAnio(idUsuario, anio);
            const anterior = await this.getDatosAnio(idUsuario, anio - 1);
            const justif   = this.compararPeriodo(actual.ingresos, anterior.ingresos, `el año ${anio - 1}`);
            const topCat   = await this.getTopCategoria(idUsuario, 'ingreso', 'ANIO');
            const detalle  = topCat ? `\n\n🏆 *La mayor fuente de ingresos del año fue **${topCat.nombre}** con Bs. ${topCat.monto}.*` : '';
            return `📈 Tus **ingresos totales del año ${anio}** son:\n\n**Bs. ${actual.ingresos.toFixed(2)}**\n\n${justif}${detalle}`;
        }

        const actual   = await this.getDatosMes(idUsuario);
        const anterior = await this.getDatosMesAnterior(idUsuario);
        const justif   = this.compararPeriodo(actual.ingresos, anterior.ingresos, 'el mes pasado');
        const topCat   = await this.getTopCategoria(idUsuario, 'ingreso', 'MES');
        const detalle  = topCat ? `\n\n🏆 *La mayor fuente de ingreso del mes fue **${topCat.nombre}** con Bs. ${topCat.monto}.*` : '';
        return `📈 Tus **ingresos de ${mes}** son:\n\n**Bs. ${actual.ingresos.toFixed(2)}**\n\n${justif}${detalle}`;
    }

    // ─── RESPUESTA: GASTOS ────────────────────────────────────────────────────
    private async respGastos(idUsuario: number, periodo: Periodo, mes: string, anio: number): Promise<string> {
        if (periodo === 'ANIO') {
            const actual   = await this.getDatosAnio(idUsuario, anio);
            const anterior = await this.getDatosAnio(idUsuario, anio - 1);
            const justif   = this.compararPeriodo(actual.gastos, anterior.gastos, `el año ${anio - 1}`, true);
            const topCat   = await this.getTopCategoria(idUsuario, 'gasto', 'ANIO');
            const detalle  = topCat ? `\n\n🛒 *La categoría donde más gastaste en el año fue **${topCat.nombre}** con Bs. ${topCat.monto}.*` : '';
            return `📉 Tus **gastos totales del año ${anio}** son:\n\n**Bs. ${actual.gastos.toFixed(2)}**\n\n${justif}${detalle}`;
        }

        const actual   = await this.getDatosMes(idUsuario);
        const anterior = await this.getDatosMesAnterior(idUsuario);
        const justif   = this.compararPeriodo(actual.gastos, anterior.gastos, 'el mes pasado', true);
        const topCat   = await this.getTopCategoria(idUsuario, 'gasto', 'MES');
        const detalle  = topCat ? `\n\n🛒 *La categoría donde más gastaste este mes fue **${topCat.nombre}** con Bs. ${topCat.monto}.*` : '';
        return `📉 Tus **gastos de ${mes}** son:\n\n**Bs. ${actual.gastos.toFixed(2)}**\n\n${justif}${detalle}`;
    }

    // ─── RESPUESTA: RESUMEN ───────────────────────────────────────────────────
    private async respResumen(idUsuario: number, periodo: Periodo, mes: string, anio: number): Promise<string> {
        if (periodo === 'ANIO') {
            const actual   = await this.getDatosAnio(idUsuario, anio);
            const anterior = await this.getDatosAnio(idUsuario, anio - 1);
            const saldo    = actual.ingresos - actual.gastos;
            const saldoAnt = anterior.ingresos - anterior.gastos;
            const emoji    = saldo >= 0 ? '✅' : '⚠️';

            let tendencia = '';
            if (anterior.ingresos > 0 || anterior.gastos > 0) {
                const diffSaldo = saldo - saldoAnt;
                tendencia = diffSaldo >= 0
                    ? `\n\n📈 *Respecto al ${anio - 1}, tu saldo mejoró en Bs. ${diffSaldo.toFixed(2)}.*`
                    : `\n\n📉 *Respecto al ${anio - 1}, tu saldo bajó en Bs. ${Math.abs(diffSaldo).toFixed(2)}.*`;
            }

            const topGasto = await this.getTopCategoria(idUsuario, 'gasto', 'ANIO');
            const rubros   = topGasto ? `\n\n🛒 *Tu principal gasto del año fue en **${topGasto.nombre}** (Bs. ${topGasto.monto}).*` : '';

            return `📊 **Resumen financiero — ${anio}:**\n\n- 💚 Ingresos totales: **Bs. ${actual.ingresos.toFixed(2)}**\n- 🔴 Gastos totales: **Bs. ${actual.gastos.toFixed(2)}**\n- 💰 Saldo neto: **Bs. ${saldo.toFixed(2)}** ${emoji}${rubros}${tendencia}`;
        }

        const actual   = await this.getDatosMes(idUsuario);
        const anterior = await this.getDatosMesAnterior(idUsuario);
        const saldo    = actual.ingresos - actual.gastos;
        const saldoAnt = anterior.ingresos - anterior.gastos;
        const emoji    = saldo >= 0 ? '✅' : '⚠️';
        const pctAhorro = actual.ingresos > 0 ? Math.round((saldo / actual.ingresos) * 100) : 0;

        let tendencia = '';
        if (anterior.ingresos > 0 || anterior.gastos > 0) {
            const diffSaldo = saldo - saldoAnt;
            tendencia = diffSaldo >= 0
                ? `\n\n📈 *Respecto al mes pasado, tu saldo mejoró en Bs. ${diffSaldo.toFixed(2)}.*`
                : `\n\n📉 *Respecto al mes pasado, tu saldo bajó en Bs. ${Math.abs(diffSaldo).toFixed(2)}.*`;
        }

        const topGasto = await this.getTopCategoria(idUsuario, 'gasto', 'MES');
        const rubros   = topGasto ? `\n\n🛒 *Tu principal gasto este mes fue en **${topGasto.nombre}** (Bs. ${topGasto.monto}).*` : '';
        const pctTxt   = actual.ingresos > 0 ? `\n\n💡 *Estás ahorrando el ${pctAhorro}% de tus ingresos este mes.${pctAhorro >= 20 ? ' ¡Excelente ritmo!' : pctAhorro >= 10 ? ' Buen trabajo.' : ' Intenta aumentarlo al 10-20%.'}*` : '';

        return `📊 **Resumen financiero — ${mes} ${anio}:**\n\n- 💚 Ingresos: **Bs. ${actual.ingresos.toFixed(2)}**\n- 🔴 Gastos: **Bs. ${actual.gastos.toFixed(2)}**\n- 💰 Saldo neto: **Bs. ${saldo.toFixed(2)}** ${emoji}${rubros}${pctTxt}${tendencia}`;
    }

    // ─── RESPUESTA: CATEGORÍAS ────────────────────────────────────────────────
    private async respCategorias(idUsuario: number, periodo: Periodo, mes: string, anio: number): Promise<string> {
        const wherePeriodo = periodo === 'ANIO'
            ? `AND YEAR(t.fecha_transaccion) = YEAR(CURRENT_DATE())`
            : `AND MONTH(t.fecha_transaccion) = MONTH(CURRENT_DATE()) AND YEAR(t.fecha_transaccion) = YEAR(CURRENT_DATE())`;

        const topCats = await this.entityManager.query(
            `SELECT c.nombre_categoria, COALESCE(SUM(t.monto_transaccion), 0) AS total
             FROM transacciones t
             INNER JOIN categorias c ON t.id_categoria = c.id_categoria
             WHERE t.id_usuario_registro = ?
               AND t.tipo_transaccion = 'gasto'
               AND t.fecha_eliminacion IS NULL
               ${wherePeriodo}
             GROUP BY c.id_categoria, c.nombre_categoria
             ORDER BY total DESC
             LIMIT 5`,
            [idUsuario]
        );

        if (!topCats || topCats.length === 0) {
            return `No encontré gastos por categoría ${periodo === 'ANIO' ? `en el año ${anio}` : `en ${mes}`}. ¿Ya registraste transacciones?`;
        }

        const totalGastado = topCats.reduce((acc: number, c: any) => acc + Number(c.total), 0);
        const etiquetas    = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
        const periodo_label = periodo === 'ANIO' ? `año ${anio}` : mes;

        const lista = topCats.map((c: any, i: number) => {
            const pct = totalGastado > 0 ? Math.round((Number(c.total) / totalGastado) * 100) : 0;
            return `${etiquetas[i]} **${c.nombre_categoria}**: Bs. ${Number(c.total).toFixed(2)} *(${pct}% de tus gastos)*`;
        }).join('\n');

        // Justificación: indicar si la categoría principal es normal o está alta
        const top = topCats[0];
        const topPct = totalGastado > 0 ? Math.round((Number(top.total) / totalGastado) * 100) : 0;
        let justif = '';
        if (topPct >= 50) {
            justif = `\n\n⚠️ *El ${topPct}% de tus gastos se concentra en **${top.nombre_categoria}**. Considera si hay margen para reducirlo.*`;
        } else if (topPct >= 30) {
            justif = `\n\n💡 ***${top.nombre_categoria}** representa el ${topPct}% de tus gastos — un peso significativo. Revisa si es necesario.*`;
        }

        return `🏷️ **Top categorías de gastos — ${periodo_label}:**\n\n${lista}${justif}`;
    }

    // ─── RESPUESTA: CUENTAS ───────────────────────────────────────────────────
    private async respCuentas(idUsuario: number): Promise<string> {
        const cuentas = await this.entityManager.query(
            `SELECT nombre_cuenta, saldo_inicial_cuenta, tipo_cuenta, estado_cuenta
             FROM cuentas
             WHERE id_usuario_propietario = ?
               AND fecha_eliminacion IS NULL
             ORDER BY saldo_inicial_cuenta DESC`,
            [idUsuario]
        );

        if (!cuentas || cuentas.length === 0) {
            return '🏦 Aún no tienes cuentas registradas. Puedes agregarlas desde la sección **Cuentas**.';
        }

        const tipoEmoji: Record<string, string> = {
            banco: '🏦', caja: '💵', ahorro: '🐷', corriente: '💳', otro: '📂',
        };
        const estadoLabel: Record<string, string> = {
            activa: '✅', bloqueada: '🔒', cerrada: '❌',
        };

        const totalSaldo = cuentas.reduce((acc: number, cu: any) => acc + Number(cu.saldo_inicial_cuenta || 0), 0);
        const lista      = cuentas.map((cu: any) =>
            `- ${tipoEmoji[cu.tipo_cuenta] || '📂'} **${cu.nombre_cuenta}** ${estadoLabel[cu.estado_cuenta] || ''}: Bs. ${Number(cu.saldo_inicial_cuenta || 0).toFixed(2)}`
        ).join('\n');

        const bloqueadas = cuentas.filter((c: any) => c.estado_cuenta === 'bloqueada').length;
        let justif = `\n\n💡 *Suma total entre todas tus cuentas: **Bs. ${totalSaldo.toFixed(2)}**.*`;
        if (bloqueadas > 0) {
            justif += ` Tienes ${bloqueadas} cuenta(s) bloqueada(s) que no puedes usar.`;
        }

        return `🏦 **Tus cuentas registradas:**\n\n${lista}${justif}`;
    }

    // ─── RESPUESTA: METAS ─────────────────────────────────────────────────────
    private async respMetas(idUsuario: number): Promise<string> {
        const metas = await this.entityManager.query(
            `SELECT nombre_meta, monto_objetivo, monto_actual, fecha_objetivo, estado
             FROM metas_ahorro
             WHERE id_usuario = ?
               AND estado = 'activa'
             ORDER BY fecha_objetivo ASC`,
            [idUsuario]
        );

        if (!metas || metas.length === 0) {
            return '🎯 Aún no tienes metas de ahorro activas. ¡Créalas en la sección **Metas de Ahorro** para que te ayude a seguirlas!';
        }

        const lista = metas.map((m: any) => {
            const objetivo  = Number(m.monto_objetivo || 0);
            const actual    = Number(m.monto_actual   || 0);
            const falta     = Math.max(0, objetivo - actual);
            const pct       = objetivo > 0 ? Math.min(100, Math.round((actual / objetivo) * 100)) : 0;
            const barra     = this.barraProgreso(pct);
            const fecha     = m.fecha_objetivo ? new Date(m.fecha_objetivo) : null;
            const fechaTxt  = fecha ? ` — vence ${fecha.toLocaleDateString('es-BO')}` : '';

            // Justificación por meta
            let justifMeta = '';
            if (fecha) {
                const diasRestantes = Math.ceil((fecha.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                if (diasRestantes > 0 && falta > 0) {
                    const porDia = (falta / diasRestantes).toFixed(2);
                    justifMeta = ` *(necesitas ahorrar Bs. ${porDia}/día para llegar a tiempo)*`;
                } else if (diasRestantes <= 0 && pct < 100) {
                    justifMeta = ` *⚠️ Fecha vencida y aún no alcanzaste el objetivo.*`;
                }
            }

            return `- 🎯 **${m.nombre_meta}**${fechaTxt}\n  ${barra} ${pct}% — Bs. ${actual.toFixed(2)} / Bs. ${objetivo.toFixed(2)}${justifMeta}`;
        }).join('\n');

        return `🎯 **Tus metas de ahorro activas:**\n\n${lista}`;
    }

    // ─── RESPUESTA: PRESUPUESTOS ──────────────────────────────────────────────
    private async respPresupuestos(idUsuario: number): Promise<string> {
        const presupuestos = await this.entityManager.query(
            `SELECT p.mes_anio, p.monto_limite, p.descripcion,
                    c.nombre_categoria,
                    COALESCE(
                        (SELECT SUM(t.monto_transaccion)
                         FROM transacciones t
                         WHERE t.id_categoria = p.id_categoria
                           AND t.id_usuario_registro = p.id_usuario
                           AND t.tipo_transaccion = 'gasto'
                           AND DATE_FORMAT(t.fecha_transaccion, '%Y-%m') = p.mes_anio
                           AND t.fecha_eliminacion IS NULL
                        ), 0
                    ) AS monto_gastado
             FROM presupuestos p
             LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
             WHERE p.id_usuario = ?
               AND p.estado = 'activo'
             ORDER BY p.mes_anio DESC
             LIMIT 10`,
            [idUsuario]
        );

        if (!presupuestos || presupuestos.length === 0) {
            return '📋 Aún no tienes presupuestos activos. Puedes crearlos en la sección **Presupuestos** para controlar tus gastos por categoría.';
        }

        const lista = presupuestos.map((p: any) => {
            const limite   = Number(p.monto_limite  || 0);
            const gastado  = Number(p.monto_gastado || 0);
            const restante = Math.max(0, limite - gastado);
            const pct      = limite > 0 ? Math.round((gastado / limite) * 100) : 0;
            const estado   = pct >= 100 ? '🚨 ¡Excedido!'
                           : pct >= 90  ? '⚠️ ¡Casi al límite!'
                           : pct >= 75  ? '🟡 Precaución'
                           : '✅ Bajo control';
            const cat      = p.nombre_categoria || 'Sin categoría';
            const justif   = pct < 100
                ? ` *(te quedan Bs. ${restante.toFixed(2)} disponibles)*`
                : ` *(excediste por Bs. ${(gastado - limite).toFixed(2)})*`;

            return `- 📋 **${cat}** (${p.mes_anio}): Bs. ${gastado.toFixed(2)} / Bs. ${limite.toFixed(2)} (${pct}%) ${estado}${justif}`;
        }).join('\n');

        // Alerta global
        const excedidos = presupuestos.filter((p: any) => Number(p.monto_gastado) >= Number(p.monto_limite));
        let alerta = '';
        if (excedidos.length > 0) {
            alerta = `\n\n⚠️ *Tienes **${excedidos.length}** presupuesto(s) excedido(s). Revisa tu gasto en esas categorías para el próximo mes.*`;
        }

        return `📋 **Tus presupuestos activos:**\n\n${lista}${alerta}`;
    }

    // ─── RESPUESTA: CONSEJO ───────────────────────────────────────────────────
    private async respConsejo(idUsuario: number, mes: string, anio: number): Promise<string> {
        const datosMes = await this.getDatosMes(idUsuario);
        const datosAnt = await this.getDatosMesAnterior(idUsuario);
        const ing      = datosMes.ingresos;
        const gas      = datosMes.gastos;
        const ahorro   = ing - gas;

        if (ing === 0 && gas === 0) {
            return '💡 Aún no tienes transacciones este mes. Empieza a registrar tus ingresos y gastos para recibir un análisis personalizado.';
        }

        const partes: string[] = [];

        // Estado actual
        if (ahorro < 0) {
            partes.push(`⚠️ **Alerta:** En **${mes}** gastas **Bs. ${Math.abs(ahorro).toFixed(2)} más de lo que ganas**. Estás en números rojos.`);
            partes.push(`💡 *¿Por qué?* Tus gastos (Bs. ${gas.toFixed(2)}) superan tus ingresos (Bs. ${ing.toFixed(2)}). Si continúa así, podrías endeudarte.`);
        } else {
            const pct = Math.round((ahorro / ing) * 100);
            const evaluacion = pct >= 20 ? '🌟 ¡Excelente!' : pct >= 10 ? '👍 Bien.' : '🙂 Aceptable, pero puede mejorar.';
            partes.push(`${evaluacion} En **${mes}** ahorraste **Bs. ${ahorro.toFixed(2)}** (${pct}% de tus ingresos).`);
            partes.push(`💡 *¿Por qué es así?* Porque ingresaste Bs. ${ing.toFixed(2)} y gastaste Bs. ${gas.toFixed(2)}, dejando un margen positivo.`);
        }

        // Comparación con mes anterior
        if (datosAnt.ingresos > 0 || datosAnt.gastos > 0) {
            const ahorroAnt = datosAnt.ingresos - datosAnt.gastos;
            const diffAhorro = ahorro - ahorroAnt;
            if (diffAhorro > 0) {
                partes.push(`📈 *Tendencia:* Tu ahorro mejoró Bs. ${diffAhorro.toFixed(2)} respecto al mes pasado. ¡Vas en la dirección correcta!`);
            } else if (diffAhorro < 0) {
                partes.push(`📉 *Tendencia:* Tu ahorro bajó Bs. ${Math.abs(diffAhorro).toFixed(2)} respecto al mes pasado. Revisa qué gastos aumentaron.`);
            }
        }

        // Top categoría de gasto como justificación
        const topGasto = await this.getTopCategoria(idUsuario, 'gasto', 'MES');
        if (topGasto) {
            const pctCat = ing > 0 ? Math.round((Number(topGasto.monto.replace(',', '.')) / ing) * 100) : 0;
            partes.push(`🛒 *Dónde se va más tu dinero:* **${topGasto.nombre}** consume el ${pctCat}% de tus ingresos (Bs. ${topGasto.monto}).`);
        }

        // Recomendación de la regla 50/30/20
        partes.push(`💡 **Recomendación:** Aplica la regla **50/30/20**:\n- 50% para necesidades esenciales → Bs. ${(ing * 0.5).toFixed(2)}\n- 30% para gustos personales → Bs. ${(ing * 0.3).toFixed(2)}\n- 20% para ahorro e inversión → Bs. ${(ing * 0.2).toFixed(2)}`);

        return partes.join('\n\n');
    }

    // ─── DEFAULT ──────────────────────────────────────────────────────────────
    private respDefault(): string {
        return `Hmm, no estoy seguro de lo que necesitas 🤔.\n\nPuedes preguntarme cosas como:\n- *"¿cuánto gané este mes?"*\n- *"¿cuánto gasté este año?"*\n- *"¿cómo van mis finanzas?"*\n- *"¿en qué se va mi plata?"*\n- *"dame un consejo"*\n\n¿Qué quieres saber?`;
    }

    // ─── Helpers de comparación ───────────────────────────────────────────────

    /**
     * Genera texto comparativo entre dos valores.
     * @param actual Valor actual
     * @param anterior Valor del periodo anterior
     * @param labelAnterior Etiqueta del periodo anterior (ej. "el mes pasado")
     * @param invertir Si true, subir es malo (para gastos)
     */
    private compararPeriodo(
        actual: number,
        anterior: number,
        labelAnterior: string,
        invertir = false,
    ): string {
        if (anterior === 0) return `_No hay datos de ${labelAnterior} para comparar._`;

        const diff = actual - anterior;
        const pct  = Math.abs(Math.round((diff / anterior) * 100));

        if (diff === 0) return `↔️ *Igual que ${labelAnterior}.*`;

        const sube     = diff > 0;
        const esBueno  = invertir ? !sube : sube;
        const emoji    = esBueno ? '📈' : '📉';
        const verbo    = sube ? 'subió' : 'bajó';
        const motivo   = invertir
            ? (sube ? '— gastas más que antes, revisa en qué.' : '— ¡lograste reducir tus gastos!')
            : (sube ? '— tus ingresos crecieron.' : '— tus ingresos bajaron respecto a antes.');

        return `${emoji} *${sube ? '▲' : '▼'} ${pct}% respecto a ${labelAnterior} (${verbo} Bs. ${Math.abs(diff).toFixed(2)}) ${motivo}*`;
    }

    // ─── Helpers de datos ─────────────────────────────────────────────────────
    private async getDatosMes(idUsuario: number): Promise<{ ingresos: number; gastos: number }> {
        const [row] = await this.entityManager.query(
            `SELECT
                COALESCE(SUM(CASE WHEN tipo_transaccion = 'ingreso' THEN monto_transaccion ELSE 0 END), 0) AS ingresos,
                COALESCE(SUM(CASE WHEN tipo_transaccion = 'gasto'   THEN monto_transaccion ELSE 0 END), 0) AS gastos
             FROM transacciones
             WHERE id_usuario_registro = ?
               AND MONTH(fecha_transaccion) = MONTH(CURRENT_DATE())
               AND YEAR(fecha_transaccion)  = YEAR(CURRENT_DATE())
               AND fecha_eliminacion IS NULL`,
            [idUsuario]
        );
        return { ingresos: Number(row?.ingresos || 0), gastos: Number(row?.gastos || 0) };
    }

    private async getDatosMesAnterior(idUsuario: number): Promise<{ ingresos: number; gastos: number }> {
        const [row] = await this.entityManager.query(
            `SELECT
                COALESCE(SUM(CASE WHEN tipo_transaccion = 'ingreso' THEN monto_transaccion ELSE 0 END), 0) AS ingresos,
                COALESCE(SUM(CASE WHEN tipo_transaccion = 'gasto'   THEN monto_transaccion ELSE 0 END), 0) AS gastos
             FROM transacciones
             WHERE id_usuario_registro = ?
               AND MONTH(fecha_transaccion) = MONTH(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH))
               AND YEAR(fecha_transaccion)  = YEAR(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH))
               AND fecha_eliminacion IS NULL`,
            [idUsuario]
        );
        return { ingresos: Number(row?.ingresos || 0), gastos: Number(row?.gastos || 0) };
    }

    private async getDatosAnio(idUsuario: number, anio: number): Promise<{ ingresos: number; gastos: number }> {
        const [row] = await this.entityManager.query(
            `SELECT
                COALESCE(SUM(CASE WHEN tipo_transaccion = 'ingreso' THEN monto_transaccion ELSE 0 END), 0) AS ingresos,
                COALESCE(SUM(CASE WHEN tipo_transaccion = 'gasto'   THEN monto_transaccion ELSE 0 END), 0) AS gastos
             FROM transacciones
             WHERE id_usuario_registro = ?
               AND YEAR(fecha_transaccion) = ?
               AND fecha_eliminacion IS NULL`,
            [idUsuario, anio]
        );
        return { ingresos: Number(row?.ingresos || 0), gastos: Number(row?.gastos || 0) };
    }

    private async getTopCategoria(
        idUsuario: number,
        tipo: 'ingreso' | 'gasto',
        periodo: 'MES' | 'ANIO',
    ): Promise<{ nombre: string; monto: string } | null> {
        const where = periodo === 'MES'
            ? `AND MONTH(t.fecha_transaccion) = MONTH(CURRENT_DATE()) AND YEAR(t.fecha_transaccion) = YEAR(CURRENT_DATE())`
            : `AND YEAR(t.fecha_transaccion) = YEAR(CURRENT_DATE())`;

        const rows = await this.entityManager.query(
            `SELECT c.nombre_categoria, SUM(t.monto_transaccion) AS total
             FROM transacciones t
             INNER JOIN categorias c ON t.id_categoria = c.id_categoria
             WHERE t.id_usuario_registro = ?
               AND t.tipo_transaccion = ?
               AND t.fecha_eliminacion IS NULL
               ${where}
             GROUP BY c.id_categoria, c.nombre_categoria
             ORDER BY total DESC
             LIMIT 1`,
            [idUsuario, tipo]
        );

        if (!rows || rows.length === 0) return null;
        return { nombre: rows[0].nombre_categoria, monto: Number(rows[0].total).toFixed(2) };
    }

    private getNombreMes(): string {
        const meses = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
        ];
        return meses[new Date().getMonth()];
    }

    private barraProgreso(pct: number): string {
        const llenos = Math.round(pct / 10);
        return '█'.repeat(Math.min(llenos, 10)) + '░'.repeat(Math.max(0, 10 - llenos));
    }
}
