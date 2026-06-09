import { useEffect, useState } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { Landmark, Trash2, Plus, Edit2 } from 'lucide-react';

export default function CuentasPage() {
    const [cuentas, setCuentas] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        nombre_cuenta: '',
        tipo_cuenta: 'banco',
        saldo_inicial_cuenta: 0,
        codigo_moneda: 'BOB'
    });

    const fetchCuentas = async () => {
        try {
            const res = await api.get('/cuentas');
            setCuentas(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCuentas();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/cuentas/${editingId}`, formData);
            } else {
                await api.post('/cuentas', formData);
            }
            closeModal();
            fetchCuentas();
        } catch (err) {
            alert("Error al guardar cuenta");
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ nombre_cuenta: '', tipo_cuenta: 'banco', saldo_inicial_cuenta: 0, codigo_moneda: 'BOB' });
    };

    const openEdit = (cuenta: any) => {
        setEditingId(cuenta.id_cuenta);
        setFormData({
            nombre_cuenta: cuenta.nombre_cuenta,
            tipo_cuenta: cuenta.tipo_cuenta,
            saldo_inicial_cuenta: Number(cuenta.saldo_inicial_cuenta || cuenta.saldo_actual || 0),
            codigo_moneda: cuenta.codigo_moneda || cuenta.moneda || 'BOB'
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (confirm("¿Seguro de inhabilitar esta cuenta?")) {
            try {
                await api.delete(`/cuentas/${id}`);
                fetchCuentas();
            } catch (err) {
                alert("Error al eliminar");
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-brand-600/20 p-3 rounded-xl border border-brand-500/30">
                            <Landmark className="text-brand-600 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Cuentas y Billeteras</h2>
                            <p className="text-sm text-slate-500">Gestioná tus cuentas bancarias, efectivo y billeteras virtuales.</p>
                        </div>
                    </div>
                    <button onClick={() => { setEditingId(null); setFormData({ nombre_cuenta: '', tipo_cuenta: 'banco', saldo_inicial_cuenta: 0, codigo_moneda: 'BOB' }); setShowModal(true); }} className="flex items-center gap-2 bg-brand-600 px-4 py-2 flex-shrink-0 rounded-lg text-sm font-medium text-white shadow hover:bg-brand-700 transition">
                        <Plus className="w-4 h-4" /> Agregar Cuenta
                    </button>
                </div>

                {loading ? <div className="text-center py-10 text-slate-400">Cargando...</div> : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {cuentas.length === 0 ? (
                            <div className="col-span-full text-center py-10 text-slate-400">No hay cuentas registradas.</div>
                        ) : cuentas.map(cuenta => (
                            <div key={cuenta.id_cuenta} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 flex flex-col justify-between transition-transform hover:scale-[1.02]">
                                <div>
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="text-lg font-bold text-slate-800">{cuenta.nombre_cuenta}</h3>
                                            <span className="text-xs uppercase font-bold text-slate-500">{cuenta.tipo_cuenta}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => openEdit(cuenta)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button onClick={() => handleDelete(cuenta.id_cuenta)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="my-4">
                                        <p className="text-sm text-slate-500">Saldo Disponible</p>
                                        <p className="text-3xl font-black text-emerald-600">
                                            {cuenta.codigo_moneda === 'USD' ? '$us.' : 'Bs.'} {Number(cuenta.saldo_actual).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
                                    <span>Moneda: {cuenta.codigo_moneda || cuenta.moneda}</span>
                                    <span className="font-mono">ID: #{cuenta.id_cuenta}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                            <h3 className="text-xl font-bold text-slate-800 mb-4">{editingId ? 'Editar Cuenta' : 'Nueva Cuenta Receptora'}</h3>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre Entidad / Billetera</label>
                                    <input required className="w-full border border-slate-300 p-2 rounded text-slate-800 focus:ring-2 outline-none" value={formData.nombre_cuenta} onChange={(e) => setFormData({ ...formData, nombre_cuenta: e.target.value })} placeholder="Ej: Banco Nacional" />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                                        <select className="w-full border border-slate-300 p-2 rounded text-slate-800 focus:ring-2 outline-none" value={formData.tipo_cuenta} onChange={(e) => setFormData({ ...formData, tipo_cuenta: e.target.value })}>
                                            <option value="banco">Banco / Bancaria</option>
                                            <option value="caja">Caja (Efectivo)</option>
                                            <option value="ahorro">Caja Ahorro</option>
                                            <option value="corriente">Cuenta Corriente</option>
                                            <option value="otro">Otro / Billetera Móvil</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Moneda</label>
                                        <select className="w-full border border-slate-300 p-2 rounded text-slate-800 focus:ring-2 outline-none" value={formData.codigo_moneda} onChange={(e) => setFormData({ ...formData, codigo_moneda: e.target.value })}>
                                            <option value="BOB">Bs (Bolivianos)</option>
                                            <option value="USD">USD (Dólares)</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Saldo Inicial</label>
                                    <input type="number" step="0.01" required className="w-full border border-slate-300 p-2 rounded text-slate-800 focus:ring-2 outline-none" value={formData.saldo_inicial_cuenta} onChange={(e) => setFormData({ ...formData, saldo_inicial_cuenta: Number(e.target.value) })} />
                                </div>
                                <div className="flex gap-2 justify-end mt-6">
                                    <button type="button" onClick={closeModal} className="px-4 py-2 border rounded text-slate-700 hover:bg-slate-50">Cancelar</button>
                                    <button type="submit" className="px-4 py-2 bg-brand-600 text-white rounded hover:bg-brand-700">Guardar</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
