import { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { ArrowRightLeft, Plus, Trash2, SwitchCamera, AlertCircle } from 'lucide-react';

export default function TransferenciasPage() {
    const { id_usuario } = useAuth();
    const [transferencias, setTransferencias] = useState<any[]>([]);
    const [cuentas, setCuentas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [formData, setFormData] = useState({
        id_cuenta_origen: '',
        id_cuenta_destino: '',
        monto_transferencia: '',
        descripcion_transferencia: '',
    });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [trfRes, cuentasRes] = await Promise.all([
                api.get(`/transferencias?id_usuario=${id_usuario}`),
                api.get(`/cuentas?id_usuario=${id_usuario}`),
            ]);
            setTransferencias(trfRes.data);
            setCuentas(cuentasRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id_usuario) fetchData();
        else setLoading(false);
    }, [id_usuario]);

    const openCreate = () => {
        setFormData({ id_cuenta_origen: '', id_cuenta_destino: '', monto_transferencia: '', descripcion_transferencia: '' });
        setErrorMsg('');
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.id_cuenta_origen === formData.id_cuenta_destino) {
            setErrorMsg('La cuenta origen y destino no pueden ser la misma.');
            return;
        }
        setSaving(true);
        setErrorMsg('');
        try {
            await api.post('/transferencias', {
                id_cuenta_origen: Number(formData.id_cuenta_origen),
                id_cuenta_destino: Number(formData.id_cuenta_destino),
                id_usuario_registro: id_usuario,
                monto_transferencia: Number(formData.monto_transferencia),
                descripcion_transferencia: formData.descripcion_transferencia || undefined,
            });
            setShowModal(false);
            fetchData();
        } catch (err: any) {
            setErrorMsg(err.response?.data?.message || 'Error al registrar la transferencia.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Anular esta transferencia?')) return;
        try {
            await api.delete(`/transferencias/${id}?id_usuario=${id_usuario}`);
            fetchData();
        } catch (err) {
            console.error(err);
        }
    };

    const estadoBadge = (estado: string) => {
        if (estado === 'completada') return 'bg-emerald-100 text-emerald-700';
        if (estado === 'pendiente') return 'bg-yellow-100 text-yellow-700';
        return 'bg-red-100 text-red-600';
    };

    const formatFecha = (fecha: string) =>
        new Date(fecha).toLocaleDateString('es-BO', {
            day: '2-digit', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10 overflow-auto">

                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
                            <ArrowRightLeft className="text-indigo-500" /> Transferencias
                        </h2>
                        <p className="text-slate-500 mt-1">Mové fondos entre tus cuentas bancarias.</p>
                    </div>
                    <button
                        onClick={openCreate}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm font-medium transition-colors shadow-sm"
                    >
                        <Plus className="w-4 h-4" /> Nueva Transferencia
                    </button>
                </div>

                {/* Content */}
                {loading ? (
                    <p className="text-slate-400 text-center py-20">Cargando transferencias...</p>
                ) : transferencias.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                        <SwitchCamera className="w-16 h-16 mb-4 opacity-30" />
                        <p className="text-lg font-medium">Sin transferencias registradas</p>
                        <p className="text-sm mt-1">Usá el botón "Nueva Transferencia" para mover fondos entre cuentas.</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Referencia</th>
                                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Origen</th>
                                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Destino</th>
                                    <th className="text-right px-6 py-4 font-semibold text-slate-600">Monto</th>
                                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Estado</th>
                                    <th className="text-left px-6 py-4 font-semibold text-slate-600">Fecha</th>
                                    <th className="px-6 py-4"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {transferencias.map((t: any) => (
                                    <tr key={t.id_transferencia} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs text-slate-500">{t.referencia_transferencia}</td>
                                        <td className="px-6 py-4 font-medium text-slate-700">
                                            {t.cuentaOrigen?.nombre_cuenta || `Cuenta #${t.id_cuenta_origen}`}
                                        </td>
                                        <td className="px-6 py-4 text-slate-600">
                                            {t.cuentaDestino?.nombre_cuenta || `Cuenta #${t.id_cuenta_destino}`}
                                        </td>
                                        <td className="px-6 py-4 text-right font-bold text-slate-800">
                                            Bs. {Number(t.monto_transferencia).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${estadoBadge(t.estado_transferencia)}`}>
                                                {t.estado_transferencia}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-500 text-xs">{formatFecha(t.fecha_transferencia)}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleDelete(t.id_transferencia)}
                                                className="text-slate-300 hover:text-red-500 transition-colors"
                                                title="Anular transferencia"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {/* Modal nueva transferencia */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <ArrowRightLeft className="w-5 h-5 text-indigo-500" /> Nueva Transferencia
                        </h3>

                        {errorMsg && (
                            <div className="flex items-center gap-2 bg-red-50 text-red-600 border border-red-100 rounded-lg px-4 py-3 mb-4 text-sm">
                                <AlertCircle className="w-4 h-4 shrink-0" /> {errorMsg}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Cuenta Origen</label>
                                <select
                                    value={formData.id_cuenta_origen}
                                    onChange={e => setFormData({ ...formData, id_cuenta_origen: e.target.value })}
                                    required
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                >
                                    <option value="">Seleccionar cuenta origen...</option>
                                    {cuentas.map((c: any) => (
                                        <option key={c.id_cuenta} value={c.id_cuenta}>
                                            {c.nombre_cuenta} — {c.codigo_moneda}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Cuenta Destino</label>
                                <select
                                    value={formData.id_cuenta_destino}
                                    onChange={e => setFormData({ ...formData, id_cuenta_destino: e.target.value })}
                                    required
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                >
                                    <option value="">Seleccionar cuenta destino...</option>
                                    {cuentas
                                        .filter((c: any) => String(c.id_cuenta) !== formData.id_cuenta_origen)
                                        .map((c: any) => (
                                            <option key={c.id_cuenta} value={c.id_cuenta}>
                                                {c.nombre_cuenta} — {c.codigo_moneda}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Monto (Bs)</label>
                                <input
                                    type="number" min="0.01" step="0.01"
                                    value={formData.monto_transferencia}
                                    onChange={e => setFormData({ ...formData, monto_transferencia: e.target.value })}
                                    required
                                    placeholder="0.00"
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Descripción (opcional)</label>
                                <input
                                    type="text"
                                    value={formData.descripcion_transferencia}
                                    onChange={e => setFormData({ ...formData, descripcion_transferencia: e.target.value })}
                                    placeholder="ej: pago de nómina, caja chica..."
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                                >
                                    {saving ? 'Registrando...' : 'Registrar Transferencia'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
