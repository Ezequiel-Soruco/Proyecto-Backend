import { useEffect, useState } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { MonitorDot, RefreshCw } from 'lucide-react';

const accionConfig: Record<string, { label: string; cls: string }> = {
    CREAR: { label: 'CREAR', cls: 'bg-emerald-100 text-emerald-700' },
    EDITAR: { label: 'EDITAR', cls: 'bg-blue-100 text-blue-700' },
    ELIMINAR: { label: 'ELIMINAR', cls: 'bg-red-100 text-red-700' },
};

function DetallesCell({ log }: { log: any }) {
    const accion = log.accion?.toUpperCase();

    if (accion === 'ELIMINAR') {
        const data = log.valores_anteriores;
        if (!data) return <span className="text-slate-500 italic text-xs">—</span>;
        // Mostrar el nombre o campo más relevante del registro eliminado
        const nombre = data.nombre_cuenta || data.nombre_categoria || data.nombre_meta ||
            data.nombre_usuario || data.nombre_rol || data.nombre_meta ||
            data.referencia_transferencia || data.referencia_transaccion ||
            `ID ${log.registro_id}`;
        return (
            <span
                className="text-xs text-red-600 font-medium"
                title={JSON.stringify(data, null, 2)}
            >
                🗑 {nombre}
            </span>
        );
    }

    if (accion === 'CREAR') {
        const data = log.valores_nuevos;
        if (!data) return <span className="text-slate-500 italic text-xs">—</span>;
        const nombre = data.nombre_cuenta || data.nombre_categoria || data.nombre_meta ||
            data.nombre_usuario || data.nombre_rol ||
            data.referencia_transferencia || data.referencia_transaccion ||
            `ID ${log.registro_id}`;
        return (
            <span className="text-xs text-emerald-700 font-medium" title={JSON.stringify(data, null, 2)}>
                ✚ {nombre}
            </span>
        );
    }

    // EDITAR — mostrar los campos que cambiaron
    const anterior = log.valores_anteriores;
    const nuevo = log.valores_nuevos;
    const fields = Object.keys(nuevo || anterior || {}).slice(0, 3);
    if (fields.length === 0) return <span className="text-slate-500 italic text-xs">—</span>;
    return (
        <span
            className="text-xs text-blue-700"
            title={`Antes: ${JSON.stringify(anterior)}\nDespués: ${JSON.stringify(nuevo)}`}
        >
            ✎ {fields.join(', ')}
        </span>
    );
}

export default function AuditoriaCambiosPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filtroAccion, setFiltroAccion] = useState('TODOS');
    const [filtroTabla, setFiltroTabla] = useState('TODAS');

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await api.get('/auditoria-cambios');
            setLogs(res.data);
        } catch (err) {
            console.error('Error fetching auditoria', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchLogs(); }, []);

    const tablas = ['TODAS', ...Array.from(new Set(logs.map(l => l.tabla_afectada))).sort()];

    const filtered = logs.filter(l => {
        const coincideAccion = filtroAccion === 'TODOS' || l.accion?.toUpperCase() === filtroAccion;
        const coincideTabla = filtroTabla === 'TODAS' || l.tabla_afectada === filtroTabla;
        return coincideAccion && coincideTabla;
    });

    const formatFecha = (f: string) => {
        if (!f) return '—';
        return new Date(f).toLocaleString('es-BO', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-8 overflow-auto">

                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="bg-indigo-600/20 p-3 rounded-xl border border-indigo-500/30">
                            <MonitorDot className="text-indigo-500 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Auditoría de Cambios</h2>
                            <p className="text-sm text-slate-500">Historial de creaciones, ediciones y <span className="text-red-500 font-semibold">eliminaciones</span> en el sistema.</p>
                        </div>
                    </div>
                    <button onClick={fetchLogs} className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition-colors">
                        <RefreshCw className="w-4 h-4" /> Actualizar
                    </button>
                </div>

                {/* Filtros */}
                <div className="flex flex-wrap gap-3 mb-5">
                    {/* Filtro acción */}
                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg overflow-hidden shadow-sm">
                        {['TODOS', 'CREAR', 'EDITAR', 'ELIMINAR'].map(a => (
                            <button
                                key={a}
                                onClick={() => setFiltroAccion(a)}
                                className={`px-3 py-1.5 text-xs font-semibold transition-colors ${filtroAccion === a
                                    ? a === 'TODOS' ? 'bg-slate-800 text-white'
                                        : a === 'CREAR' ? 'bg-emerald-500 text-white'
                                            : a === 'EDITAR' ? 'bg-blue-500 text-white'
                                                : 'bg-red-500 text-white'
                                    : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                {a === 'ELIMINAR' ? '🗑 ELIMINAR' : a === 'CREAR' ? '✚ CREAR' : a === 'EDITAR' ? '✎ EDITAR' : a}
                            </button>
                        ))}
                    </div>

                    {/* Filtro tabla */}
                    <select
                        value={filtroTabla}
                        onChange={e => setFiltroTabla(e.target.value)}
                        className="border border-slate-200 rounded-lg px-3 py-1.5 text-xs text-slate-600 bg-white shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                        {tablas.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>

                    <span className="text-xs text-slate-400 self-center ml-auto">
                        {filtered.length} registro{filtered.length !== 1 ? 's' : ''}
                    </span>
                </div>

                {/* Tabla */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Fecha / Hora</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Usuario</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Acción</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Tabla</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">ID</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Detalle</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={6} className="text-center py-10 text-slate-400">Cargando...</td></tr>
                                ) : filtered.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center py-10 text-slate-400">
                                        {filtroAccion === 'ELIMINAR'
                                            ? 'No hay eliminaciones registradas aún.'
                                            : 'No hay registros para este filtro.'}
                                    </td></tr>
                                ) : filtered.map((l) => {
                                    const cfg = accionConfig[l.accion?.toUpperCase()] || { label: l.accion, cls: 'bg-slate-100 text-slate-600' };
                                    return (
                                        <tr key={l.id_auditoria} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                            <td className="px-5 py-3 text-slate-600 font-mono text-xs whitespace-nowrap">
                                                {formatFecha(l.fecha_cambio)}
                                            </td>
                                            <td className="px-5 py-3 font-medium text-slate-700 text-xs">
                                                {l.id_usuario ? `Usuario #${l.id_usuario}` : <span className="text-slate-500 italic">Sistema</span>}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span className={`px-2 py-1 text-xs font-bold rounded-md ${cfg.cls}`}>
                                                    {cfg.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 font-mono text-xs text-slate-600">
                                                {l.tabla_afectada}
                                            </td>
                                            <td className="px-5 py-3 text-slate-600 text-xs">
                                                {l.registro_id ? `#${l.registro_id}` : '—'}
                                            </td>
                                            <td className="px-5 py-3 max-w-xs">
                                                <DetallesCell log={l} />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}
