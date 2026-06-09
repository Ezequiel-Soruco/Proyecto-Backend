import { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { PiggyBank, Plus, Trash2, Edit2, Check } from 'lucide-react';

export default function MetasAhorroPage() {
    const { id_usuario } = useAuth();
    const [metas, setMetas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showAbonarModal, setShowAbonarModal] = useState<any>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [abonoMonto, setAbonoMonto] = useState('');
    const [formData, setFormData] = useState({
        nombre_meta: '', descripcion: '', monto_objetivo: '', fecha_objetivo: ''
    });

    const fetchMetas = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/metas-ahorro?id_usuario=${id_usuario}`);
            setMetas(res.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { if (id_usuario) fetchMetas(); else setLoading(false); }, [id_usuario]);

    const openCreate = () => {
        setEditingId(null);
        setFormData({ nombre_meta: '', descripcion: '', monto_objetivo: '', fecha_objetivo: '' });
        setShowModal(true);
    };

    const openEdit = (m: any) => {
        setEditingId(m.id_meta);
        setFormData({
            nombre_meta: m.nombre_meta,
            descripcion: m.descripcion || '',
            monto_objetivo: m.monto_objetivo,
            fecha_objetivo: m.fecha_objetivo ? m.fecha_objetivo.substring(0, 10) : ''
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload = { ...formData, id_usuario, monto_objetivo: Number(formData.monto_objetivo) };
        try {
            if (editingId) {
                await api.put(`/metas-ahorro/${editingId}`, payload);
            } else {
                await api.post('/metas-ahorro', payload);
            }
            setShowModal(false);
            fetchMetas();
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar esta meta?')) return;
        await api.delete(`/metas-ahorro/${id}`);
        fetchMetas();
    };

    const handleAbonar = async () => {
        if (!showAbonarModal || !abonoMonto) return;
        await api.post(`/metas-ahorro/${showAbonarModal.id_meta}/abonar`, { monto: Number(abonoMonto) });
        setShowAbonarModal(null);
        setAbonoMonto('');
        fetchMetas();
    };

    const diasRestantes = (fecha: string) => {
        if (!fecha) return null;
        const diff = new Date(fecha).getTime() - Date.now();
        return Math.ceil(diff / (1000 * 60 * 60 * 24));
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10 overflow-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-brand-600/20 p-3 rounded-xl border border-brand-500/30 w-12 h-12 flex justify-center items-center">
                            <PiggyBank className="text-brand-600 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Metas de Ahorro</h2>
                            <p className="text-sm text-slate-500">Definí objetivos y seguí tu progreso de ahorro.</p>
                        </div>
                    </div>
                    <button onClick={openCreate} className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 text-sm font-medium shadow transition">
                        <Plus className="w-4 h-4" /> Nueva Meta
                    </button>
                </div>

                {loading ? (
                    <div className="text-center py-20 text-slate-400">Cargando metas...</div>
                ) : metas.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-100 flex flex-col items-center justify-center py-24 text-slate-400 shadow-sm">
                        <PiggyBank className="w-16 h-16 mb-4 opacity-30 text-brand-500" />
                        <p className="text-lg font-medium text-slate-700">Aún no tenés metas de ahorro</p>
                        <p className="text-sm mt-1">Creá tu primera meta con el botón de arriba</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {metas.map((m: any) => {
                            const pct = Math.min(Math.round((Number(m.monto_actual) / Number(m.monto_objetivo)) * 100), 100);
                            const dias = diasRestantes(m.fecha_objetivo);
                            const completada = m.estado === 'completada';
                            return (
                                <div key={m.id_meta} className={`bg-white rounded-2xl p-6 shadow-sm border transition-transform hover:scale-[1.02] ${completada ? 'border-emerald-200 bg-emerald-50/50' : 'border-slate-100'}`}>
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-lg">{m.nombre_meta}</h3>
                                            {m.descripcion && <p className="text-xs text-slate-500 mt-0.5">{m.descripcion}</p>}
                                        </div>
                                        <div className="flex gap-2">
                                            {!completada && <button onClick={() => openEdit(m)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Editar"><Edit2 className="w-4 h-4" /></button>}
                                            <button onClick={() => handleDelete(m.id_meta)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar"><Trash2 className="w-4 h-4" /></button>
                                        </div>
                                    </div>

                                    {completada && (
                                        <div className="flex items-center gap-2 text-emerald-600 font-semibold text-sm mb-3">
                                            <div className="bg-emerald-100 p-1 rounded-full"><Check className="w-4 h-4" /></div> ¡Meta completada!
                                        </div>
                                    )}

                                    <div className="mb-4">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span className="text-slate-600">Progreso</span>
                                            <span className="font-bold text-slate-800">{pct}%</span>
                                        </div>
                                        <div className="w-full bg-slate-200 rounded-full h-3 overflow-hidden">
                                            <div
                                                className={`h-3 rounded-full transition-all duration-500 ${completada ? 'bg-emerald-500' : 'bg-brand-500'}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                        <div className="flex justify-between text-xs text-slate-500 mt-2 font-medium">
                                            <span>Bs. {Number(m.monto_actual).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
                                            <span>Bs. {Number(m.monto_objetivo).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </div>

                                    {dias !== null && !completada && (
                                        <div className="flex items-center justify-between mt-auto pt-2">
                                            <p className={`text-xs font-semibold px-2 py-1 rounded-md ${dias < 0 ? 'bg-red-50 text-red-600' : dias < 30 ? 'bg-yellow-50 text-yellow-600' : 'bg-slate-100 text-slate-500'}`}>
                                                {dias < 0 ? `Venció hace ${Math.abs(dias)} días` : `${dias} días restantes`}
                                            </p>
                                        </div>
                                    )}

                                    {!completada && (
                                        <button onClick={() => setShowAbonarModal(m)}
                                            className="w-full mt-4 py-2 bg-brand-600/10 text-brand-600 rounded-lg text-sm font-bold hover:bg-brand-600 hover:text-white transition-all shadow-sm">
                                            + ABONAR
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>

            {/* Modal Crear/Editar */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">{editingId ? 'Editar Meta' : 'Nueva Meta de Ahorro'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Nombre</label>
                                <input type="text" value={formData.nombre_meta} onChange={e => setFormData({ ...formData, nombre_meta: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Descripción</label>
                                <input type="text" value={formData.descripcion} onChange={e => setFormData({ ...formData, descripcion: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Monto Objetivo (Bs)</label>
                                <input type="number" min="1" step="0.01" value={formData.monto_objetivo} onChange={e => setFormData({ ...formData, monto_objetivo: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Fecha Objetivo</label>
                                <input type="date" value={formData.fecha_objetivo} onChange={e => setFormData({ ...formData, fecha_objetivo: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm" />
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">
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

            {/* Modal Abonar */}
            {showAbonarModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Abonar a "{showAbonarModal.nombre_meta}"</h3>
                        <p className="text-sm text-slate-500 mb-6">
                            Falta Bs. {(Number(showAbonarModal.monto_objetivo) - Number(showAbonarModal.monto_actual)).toLocaleString('es-BO', { minimumFractionDigits: 2 })} para completar la meta.
                        </p>
                        <input type="number" min="1" step="0.01" placeholder="Monto a abonar (Bs)" value={abonoMonto}
                            onChange={e => setAbonoMonto(e.target.value)}
                            className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm mb-4" />
                        <div className="flex gap-3">
                            <button onClick={() => { setShowAbonarModal(null); setAbonoMonto(''); }}
                                className="flex-1 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm hover:bg-slate-50">
                                Cancelar
                            </button>
                            <button onClick={handleAbonar} className="flex-1 py-2 bg-brand-600 text-white rounded-lg text-sm font-medium hover:bg-brand-700">
                                Confirmar Abono
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
