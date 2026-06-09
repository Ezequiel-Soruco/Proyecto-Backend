import { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { Target, Plus, Trash2, PiggyBank } from 'lucide-react';

const mesActual = new Date().toISOString().substring(0, 7);

export default function PresupuestosPage() {
    const { id_usuario } = useAuth();
    const [presupuestos, setPresupuestos] = useState<any[]>([]);
    const [categorias, setCategorias] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [mes, setMes] = useState(mesActual);
    const [formData, setFormData] = useState({ id_categoria: '', mes_anio: mesActual, monto_limite: '', descripcion: '' });

    const fetchData = async () => {
        setLoading(true);
        try {
            const [presRes, catRes] = await Promise.all([
                api.get(`/presupuestos/estado?id_usuario=${id_usuario}&mes=${mes}`),
                api.get('/categorias')
            ]);
            setPresupuestos(presRes.data);
            setCategorias(catRes.data.filter((c: any) => c.tipo_categoria === 'gasto'));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { if (id_usuario) fetchData(); else setLoading(false); }, [id_usuario, mes]);

    const openCreate = () => {
        setEditingId(null);
        setFormData({ id_categoria: '', mes_anio: mes, monto_limite: '', descripcion: '' });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { ...formData, id_usuario, monto_limite: Number(formData.monto_limite) };
        try {
            if (editingId) {
                await api.put(`/presupuestos/${editingId}`, payload);
            } else {
                await api.post('/presupuestos', payload);
            }
            setShowModal(false);
            fetchData();
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar este presupuesto?')) return;
        await api.delete(`/presupuestos/${id}`);
        fetchData();
    };

    const alertColor = (alerta: string) => {
        if (alerta === 'rojo') return { bar: 'bg-red-500', text: 'text-red-600', bg: 'bg-red-50 border-red-200' };
        if (alerta === 'amarillo') return { bar: 'bg-yellow-500', text: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' };
        return { bar: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' };
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10 overflow-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-brand-600/20 p-3 rounded-xl border border-brand-500/30">
                            <Target className="text-brand-600 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Presupuestos Mensuales</h2>
                            <p className="text-sm text-slate-500">Controlá cuánto gastás en cada categoría por mes.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <input type="month" value={mes} onChange={e => setMes(e.target.value)}
                            className="bg-white border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-sm shadow-sm outline-none focus:ring-2 focus:ring-brand-500" />
                        <button onClick={openCreate} className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 text-sm font-medium shadow transition">
                            <Plus className="w-4 h-4" /> Nuevo Presupuesto
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-slate-400">Cargando presupuestos...</div>
                ) : presupuestos.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-24 text-slate-400 shadow-sm">
                        <PiggyBank className="w-16 h-16 mb-4 opacity-30 text-brand-500" />
                        <p className="text-lg font-medium text-slate-700">Sin presupuestos para {mes}</p>
                        <p className="text-sm mt-1">Creá uno con el botón "Nuevo Presupuesto"</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {presupuestos.map((p: any) => {
                            const colors = alertColor(p.alerta);
                            return (
                                <div key={p.id_presupuesto} className={`bg-white border rounded-2xl p-6 shadow-sm transition-transform hover:scale-[1.02] ${colors.bg}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-lg">{p.categoria?.nombre_categoria}</h3>
                                            <p className="text-xs text-slate-500 mt-0.5">{p.mes_anio}</p>
                                        </div>
                                        <button onClick={() => handleDelete(p.id_presupuesto)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="mb-3">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-600">Gastado</span>
                                            <span className={`font-bold ${colors.text}`}>
                                                Bs. {Number(p.gastado).toLocaleString('es-BO', { minimumFractionDigits: 2 })} / {Number(p.monto_limite).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                                            <div
                                                className={`h-2.5 rounded-full transition-all duration-500 ${colors.bar}`}
                                                style={{ width: `${Math.min(p.porcentaje, 100)}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center text-xs mt-4">
                                        <span className={`font-semibold px-2 py-1 rounded-md bg-white/50 ${colors.text}`}>
                                            {p.porcentaje}% utilizado
                                        </span>
                                        <span className="text-slate-500 font-medium">
                                            {p.alerta === 'rojo' ? '⛔ Excedido' : p.alerta === 'amarillo' ? '⚠️ Cerca del límite' : '✅ Bajo control'}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">
                            {editingId ? 'Editar Presupuesto' : 'Nuevo Presupuesto'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Categoría</label>
                                <select value={formData.id_categoria} onChange={e => setFormData({ ...formData, id_categoria: e.target.value })} required
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm">
                                    <option value="">Seleccionar categoría...</option>
                                    {categorias.map((c: any) => (
                                        <option key={c.id_categoria} value={c.id_categoria}>{c.nombre_categoria}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Mes</label>
                                <input type="month" value={formData.mes_anio} onChange={e => setFormData({ ...formData, mes_anio: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Límite (Bs)</label>
                                <input type="number" min="1" step="0.01" value={formData.monto_limite}
                                    onChange={e => setFormData({ ...formData, monto_limite: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Nota (opcional)</label>
                                <input type="text" value={formData.descripcion}
                                    onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)}
                                    className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
                                    {editingId ? 'Actualizar' : 'Crear'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
