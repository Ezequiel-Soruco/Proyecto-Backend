import { useEffect, useState } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { ListPlus, Trash2, Edit2 } from 'lucide-react';

export default function CategoriasPage() {
    const [categorias, setCategorias] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState({ nombre_categoria: '', tipo_categoria: 'gasto', descripcion_categoria: '' });

    const fetchCategorias = async () => {
        try {
            const res = await api.get('/categorias');
            setCategorias(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategorias();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = {
                nombre_categoria: formData.nombre_categoria,
                tipo_categoria: formData.tipo_categoria
            };
            if (editingId) {
                await api.put(`/categorias/${editingId}`, payload);
            } else {
                await api.post('/categorias', payload);
            }
            closeModal();
            fetchCategorias();
        } catch (err) {
            alert("Error al guardar categoría");
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingId(null);
        setFormData({ nombre_categoria: '', tipo_categoria: 'gasto', descripcion_categoria: '' });
    };

    const openEdit = (cat: any) => {
        setEditingId(cat.id_categoria);
        setFormData({
            nombre_categoria: cat.nombre_categoria,
            tipo_categoria: cat.tipo_categoria,
            descripcion_categoria: cat.descripcion_categoria || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (confirm("¿Estás seguro de inhabilitar esta categoría?")) {
            try {
                await api.delete(`/categorias/${id}`);
                fetchCategorias();
            } catch (err) {
                alert("Error al eliminar");
            }
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-8 overflow-auto">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-brand-600/20 p-3 rounded-xl border border-brand-500/30">
                            <ListPlus className="text-brand-600 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Administrar Categorías</h2>
                            <p className="text-sm text-slate-500">Gestión de categorías para registrar ingresos y gastos.</p>
                        </div>
                    </div>
                    <button onClick={() => { setEditingId(null); setFormData({ nombre_categoria: '', tipo_categoria: 'gasto', descripcion_categoria: '' }); setShowModal(true); }} className="flex items-center gap-2 bg-brand-600 px-4 py-2 flex-shrink-0 rounded-lg text-sm font-medium text-white shadow hover:bg-brand-700 transition">
                        <ListPlus className="w-4 h-4" /> Nueva Categoría
                    </button>
                </div>

                {loading ? <div className="text-center py-10 text-slate-400">Cargando...</div> : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">ID</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Nombre</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Tipo</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Descripción</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase text-right">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {categorias.length === 0 ? (
                                        <tr><td colSpan={5} className="text-center py-10 text-slate-400">No hay categorías registradas.</td></tr>
                                    ) : categorias.map(cat => (
                                        <tr key={cat.id_categoria} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                            <td className="px-5 py-3 text-slate-600 font-mono text-xs">#{cat.id_categoria}</td>
                                            <td className="px-5 py-3 font-medium text-slate-800">{cat.nombre_categoria}</td>
                                            <td className="px-5 py-3">
                                                <span className={`px-2 py-1 text-xs font-bold rounded-md ${cat.tipo_categoria === 'ingreso' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                    {cat.tipo_categoria.toUpperCase()}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-slate-600 text-xs truncate max-w-xs">{cat.descripcion_categoria || <span className="italic text-slate-500">—</span>}</td>
                                            <td className="px-5 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button onClick={() => openEdit(cat)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(cat.id_categoria)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                {/* Modal Nueva Categoria */}
                {showModal && (
                    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                            <h3 className="text-xl font-bold mb-4">{editingId ? 'Editar Categoría' : 'Nueva Categoría'}</h3>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Nombre</label>
                                    <input required className="w-full border border-slate-300 p-2 rounded text-slate-800" value={formData.nombre_categoria} onChange={(e) => setFormData({ ...formData, nombre_categoria: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Tipo</label>
                                    <select className="w-full border border-slate-300 p-2 rounded text-slate-800" value={formData.tipo_categoria} onChange={(e) => setFormData({ ...formData, tipo_categoria: e.target.value })}>
                                        <option value="ingreso">Ingreso</option>
                                        <option value="gasto">Gasto</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Descripción</label>
                                    <input className="w-full border border-slate-300 p-2 rounded text-slate-800" value={formData.descripcion_categoria} onChange={(e) => setFormData({ ...formData, descripcion_categoria: e.target.value })} />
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
