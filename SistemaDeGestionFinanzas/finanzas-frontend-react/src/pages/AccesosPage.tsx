import { useEffect, useState } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { ShieldAlert } from 'lucide-react';

export default function AccesosPage() {
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchLogs = async () => {
        try {
            const res = await api.get('/auth/auditoria');
            setLogs(res.data);
        } catch (err) {
            console.error(err);
            setError('No se pudieron cargar los registros de auditoría.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <ShieldAlert className="text-brand-600" /> Auditoría de Accesos
                    </h2>
                </div>

                {loading ? (
                    <p className="text-slate-500">Cargando registros de seguridad...</p>
                ) : error ? (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">{error}</div>
                ) : (
                    <div className="bg-white rounded-xl shadow border border-slate-200 overflow-x-auto">
                        <table className="w-full text-left border-collapse whitespace-nowrap">
                            <thead>
                                <tr className="bg-slate-100 border-b border-slate-200 text-sm">
                                    <th className="p-4 font-semibold text-slate-700">Fecha y Hora</th>
                                    <th className="p-4 font-semibold text-slate-700">Usuario</th>
                                    <th className="p-4 font-semibold text-slate-700">Evento</th>
                                    <th className="p-4 font-semibold text-slate-700">Dirección IP</th>
                                    <th className="p-4 font-semibold text-slate-700">Navegador / Dispositivo</th>
                                </tr>
                            </thead>
                            <tbody className="text-sm">
                                {logs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-slate-400">
                                            No hay registros de auditoría todavía.
                                        </td>
                                    </tr>
                                ) : logs.map(log => (
                                    <tr key={log.id_auditoria_acceso} className="border-b border-slate-100 hover:bg-slate-50">
                                        <td className="p-4 text-slate-600">
                                            {new Date(log.fecha_hora_evento).toLocaleString()}
                                        </td>
                                        <td className="p-4 font-medium text-slate-800">
                                            @{log.usuario?.nombre_usuario || 'Desconocido'}
                                        </td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-md text-xs font-bold ${log.evento === 'ingreso' ? 'bg-emerald-100 text-emerald-800' :
                                                    log.evento === 'salida' ? 'bg-amber-100 text-amber-800' :
                                                        'bg-red-100 text-red-800'
                                                }`}>
                                                {log.evento?.toUpperCase()}
                                            </span>
                                        </td>
                                        <td className="p-4 font-mono text-xs text-slate-500">{log.direccion_ip}</td>
                                        <td className="p-4 text-slate-500 truncate max-w-[200px]" title={log.agente_usuario}>
                                            {log.agente_usuario || log.nombre_navegador || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>
        </div>
    );
}
