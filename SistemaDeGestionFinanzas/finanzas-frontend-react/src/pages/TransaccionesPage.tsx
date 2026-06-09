import { useEffect, useState, useMemo } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { FileText, Download, Plus, Trash2, Edit2, Search, ChevronLeft, ChevronRight, Sheet, AlertCircle } from 'lucide-react';
import { generarPDFTransacciones } from '../utils/pdfUtils';
import { useAuth } from '../contexts/AuthContext';
import * as XLSX from 'xlsx';

const PER_PAGE = 10;

export default function TransaccionesPage() {
    const { usuario, id_usuario, roles } = useAuth();
    const [transacciones, setTransacciones] = useState<any[]>([]);
    const [cuentas, setCuentas] = useState<any[]>([]);
    const [categorias, setCategorias] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [modalError, setModalError] = useState('');

    // Permissions
    const canManageTransacciones = roles.includes('Administrador') || roles.includes('Cajero');

    // Filtros
    const [busqueda, setBusqueda] = useState('');
    const [filtroTipo, setFiltroTipo] = useState('todos');
    const [filtroDesde, setFiltroDesde] = useState('');
    const [filtroHasta, setFiltroHasta] = useState('');
    const [pagina, setPagina] = useState(1);

    const [formData, setFormData] = useState({
        id_cuenta: '', id_categoria: '', fecha_transaccion: new Date().toISOString().split('T')[0],
        descripcion_transaccion: '', monto_transaccion: 0, tipo_transaccion: 'gasto'
    });

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [tRes, cRes, catRes] = await Promise.all([
                api.get('/transacciones'),
                api.get('/cuentas'),
                api.get('/categorias')
            ]);
            setTransacciones(tRes.data);
            setCuentas(cRes.data);
            setCategorias(catRes.data);
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchAll(); }, []);

    // Filtrado y paginación
    const filtradas = useMemo(() => {
        return transacciones.filter(t => {
            const textMatch = busqueda === '' ||
                t.descripcion_transaccion?.toLowerCase().includes(busqueda.toLowerCase()) ||
                t.categoria?.nombre_categoria?.toLowerCase().includes(busqueda.toLowerCase()) ||
                t.cuenta?.nombre_cuenta?.toLowerCase().includes(busqueda.toLowerCase());
            const tipoMatch = filtroTipo === 'todos' || t.tipo_transaccion === filtroTipo;
            const desdeMatch = !filtroDesde || new Date(t.fecha_transaccion) >= new Date(filtroDesde);
            const hastaMatch = !filtroHasta || new Date(t.fecha_transaccion) <= new Date(filtroHasta + 'T23:59:59');
            return textMatch && tipoMatch && desdeMatch && hastaMatch;
        });
    }, [transacciones, busqueda, filtroTipo, filtroDesde, filtroHasta]);

    const totalPaginas = Math.ceil(filtradas.length / PER_PAGE);
    const paginadas = filtradas.slice((pagina - 1) * PER_PAGE, pagina * PER_PAGE);

    // Reset pagina on filter change
    useEffect(() => { setPagina(1); }, [busqueda, filtroTipo, filtroDesde, filtroHasta]);

    const openCreate = () => {
        setEditingId(null);
        setModalError('');
        setFormData({ id_cuenta: '', id_categoria: '', fecha_transaccion: new Date().toISOString().split('T')[0], descripcion_transaccion: '', monto_transaccion: 0, tipo_transaccion: 'gasto' });
        setShowModal(true);
    };

    const openEdit = (t: any) => {
        setEditingId(t.id_transaccion);
        setModalError('');
        setFormData({
            id_cuenta: String(t.id_cuenta),
            id_categoria: String(t.id_categoria),
            fecha_transaccion: new Date(t.fecha_transaccion).toISOString().split('T')[0],
            descripcion_transaccion: t.descripcion_transaccion || '',
            monto_transaccion: Number(t.monto_transaccion),
            tipo_transaccion: t.tipo_transaccion || 'gasto'
        });
        setShowModal(true);
    };

    const handleDownloadPDF = () => generarPDFTransacciones(filtradas, usuario || 'Usuario');

    const handleDownloadExcel = () => {
        const rows = filtradas.map((t: any) => ({
            Fecha: new Date(t.fecha_transaccion).toLocaleDateString('es-BO'),
            Tipo: t.tipo_transaccion,
            'Monto (Bs)': Number(t.monto_transaccion),
            Categoría: t.categoria?.nombre_categoria || '-',
            Cuenta: t.cuenta?.nombre_cuenta || '-',
            Descripción: t.descripcion_transaccion || '-',
            Referencia: t.referencia_transaccion || '-',
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Transacciones');
        XLSX.writeFile(wb, `Transacciones_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setModalError('');
        if (!formData.id_cuenta || !formData.id_categoria) {
            setModalError('Debes seleccionar una cuenta y una categoría.');
            return;
        }
        if (!formData.monto_transaccion || Number(formData.monto_transaccion) <= 0) {
            setModalError('El monto debe ser mayor a 0.');
            return;
        }
        // Solo enviar campos que el DTO acepta (sin es_recurrente)
        const payload = {
            id_cuenta: Number(formData.id_cuenta),
            id_categoria: Number(formData.id_categoria),
            fecha_transaccion: formData.fecha_transaccion,
            descripcion_transaccion: formData.descripcion_transaccion,
            monto_transaccion: Number(formData.monto_transaccion),
            tipo_transaccion: formData.tipo_transaccion,
            id_usuario_registro: id_usuario || 1,
        };
        try {
            if (editingId) {
                await api.put(`/transacciones/${editingId}`, payload);
            } else {
                await api.post('/transacciones', payload);
            }
            setShowModal(false);
            fetchAll();
        } catch (err: any) {
            const msg = err.response?.data?.message;
            setModalError(Array.isArray(msg) ? msg.join(', ') : (msg || 'Error al guardar la transacción.'));
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar esta transacción?')) return;
        await api.delete(`/transacciones/${id}`);
        fetchAll();
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-8 overflow-auto">

                {/* ── Header ── */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-brand-600/20 p-3 rounded-xl border border-brand-500/30">
                            <FileText className="text-brand-600 w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">Transacciones</h2>
                            <p className="text-sm text-slate-500">
                                {filtradas.length} registro{filtradas.length !== 1 ? 's' : ''} encontrado{filtradas.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        <button onClick={handleDownloadExcel}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition hover:bg-emerald-700 bg-emerald-600">
                            <Sheet className="w-4 h-4" /> Excel
                        </button>
                        <button onClick={handleDownloadPDF}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition hover:bg-slate-700 bg-slate-600">
                            <Download className="w-4 h-4" /> PDF
                        </button>
                        {canManageTransacciones && (
                            <button onClick={openCreate}
                                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition hover:bg-brand-700 bg-brand-600 shadow-sm">
                                <Plus className="w-4 h-4" /> Nueva
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Barra de filtros ── */}
                <div className="bg-white rounded-2xl p-4 mb-6 flex flex-wrap gap-3 items-center shadow-sm border border-slate-100">
                    <div className="flex items-center gap-2 flex-1 min-w-[200px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                        <Search className="w-4 h-4 text-slate-400 shrink-0" />
                        <input type="text" placeholder="Buscar descripción, categoría o cuenta..."
                            value={busqueda} onChange={e => setBusqueda(e.target.value)}
                            className="flex-1 text-sm border-none outline-none bg-transparent text-slate-800 placeholder-slate-400" />
                    </div>
                    <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)}
                        className="rounded-xl px-3 py-2 text-sm font-medium bg-slate-50 border border-slate-200 text-slate-700 outline-none">
                        <option value="todos">Todos los tipos</option>
                        <option value="ingreso">Solo Ingresos</option>
                        <option value="gasto">Solo Gastos</option>
                    </select>
                    <input type="date" value={filtroDesde} onChange={e => setFiltroDesde(e.target.value)}
                        className="rounded-xl px-3 py-2 text-sm bg-slate-50 border border-slate-200 text-slate-700 outline-none" title="Desde" />
                    <input type="date" value={filtroHasta} onChange={e => setFiltroHasta(e.target.value)}
                        className="rounded-xl px-3 py-2 text-sm bg-slate-50 border border-slate-200 text-slate-700 outline-none" title="Hasta" />
                    {(busqueda || filtroTipo !== 'todos' || filtroDesde || filtroHasta) && (
                        <button onClick={() => { setBusqueda(''); setFiltroTipo('todos'); setFiltroDesde(''); setFiltroHasta(''); }}
                            className="text-xs text-red-500 hover:text-red-600 font-semibold bg-red-50 px-3 py-2 rounded-xl transition-colors">✕ Limpiar</button>
                    )}
                </div>

                {/* ── Tabla ── */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Fecha</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Tipo</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Monto</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Categoría</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Cuenta</th>
                                    <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Descripción</th>
                                    {canManageTransacciones && (
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase text-right">Acciones</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">Cargando...</td></tr>
                                ) : paginadas.length === 0 ? (
                                    <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                                        {filtradas.length === 0 && transacciones.length > 0
                                            ? 'No hay resultados para los filtros aplicados.'
                                            : 'No hay transacciones registradas.'}
                                    </td></tr>
                                ) : paginadas.map((t: any) => (
                                    <tr key={t.id_transaccion} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                        <td className="px-5 py-3 text-slate-600 font-mono text-xs">
                                            {new Date(t.fecha_transaccion).toLocaleDateString('es-BO')}
                                        </td>
                                        <td className="px-5 py-3">
                                            {t.tipo_transaccion === 'ingreso' ? (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-700">
                                                    ↑ ingreso
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-bold bg-red-100 text-red-700">
                                                    ↓ gasto
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 font-bold text-sm">
                                            {t.tipo_transaccion === 'ingreso' ? (
                                                <span className="text-emerald-600">+ Bs. {Number(t.monto_transaccion).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
                                            ) : (
                                                <span className="text-red-600">- Bs. {Number(t.monto_transaccion).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 font-medium text-slate-700">{t.categoria?.nombre_categoria || '-'}</td>
                                        <td className="px-5 py-3">
                                            <span className="text-xs font-medium px-2 py-1 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
                                                {t.cuenta?.nombre_cuenta || '-'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 text-slate-600 text-xs truncate max-w-xs">{t.descripcion_transaccion || <span className="text-slate-500">—</span>}</td>
                                        {canManageTransacciones && (
                                            <td className="px-5 py-3 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button onClick={() => openEdit(t)} className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" title="Editar">
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button onClick={() => handleDelete(t.id_transaccion)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Eliminar">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Paginación */}
                    {totalPaginas > 1 && (
                        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100">
                            <p className="text-xs text-slate-500">
                                Mostrando {((pagina - 1) * PER_PAGE) + 1} a {Math.min(pagina * PER_PAGE, filtradas.length)} de {filtradas.length}
                            </p>
                            <div className="flex items-center gap-1">
                                <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1}
                                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent">
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                                    const p = Math.max(1, Math.min(pagina - 2, totalPaginas - 4)) + i;
                                    const isActive = pagina === p;
                                    return (
                                        <button key={p} onClick={() => setPagina(p)}
                                            className={`w-8 h-8 rounded-md text-sm font-medium transition-colors ${isActive ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
                                            {p}
                                        </button>
                                    );
                                })}
                                <button onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas}
                                    className="p-1.5 rounded-md text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent">
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </main>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">
                            {editingId ? 'Editar Transacción' : 'Nueva Transacción'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Tipo</label>
                                <select value={formData.tipo_transaccion} onChange={e => setFormData({ ...formData, tipo_transaccion: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800">
                                    <option value="gasto">Gasto</option>
                                    <option value="ingreso">Ingreso</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Cuenta</label>
                                <select value={formData.id_cuenta} onChange={e => setFormData({ ...formData, id_cuenta: e.target.value })} required
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800">
                                    <option value="">Seleccionar cuenta...</option>
                                    {cuentas.map((c: any) => <option key={c.id_cuenta} value={String(c.id_cuenta)}>{c.nombre_cuenta}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Categoría</label>
                                <select value={formData.id_categoria} onChange={e => setFormData({ ...formData, id_categoria: e.target.value })} required
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800">
                                    <option value="">Seleccionar categoría...</option>
                                    {categorias.map((c: any) => <option key={c.id_categoria} value={String(c.id_categoria)}>{c.nombre_categoria}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Fecha</label>
                                <input type="date" value={formData.fecha_transaccion} onChange={e => setFormData({ ...formData, fecha_transaccion: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Monto (Bs)</label>
                                <input type="number" min="0.01" step="0.01" value={formData.monto_transaccion}
                                    onChange={e => setFormData({ ...formData, monto_transaccion: Number(e.target.value) })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800" required />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 block mb-1">Descripción</label>
                                <input type="text" value={formData.descripcion_transaccion} onChange={e => setFormData({ ...formData, descripcion_transaccion: e.target.value })}
                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800" />
                            </div>
                            <div className="flex items-center gap-3">
                                {modalError && (
                                    <div className="w-full flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-lg text-sm">
                                        <AlertCircle className="w-4 h-4 shrink-0" />
                                        {modalError}
                                    </div>
                                )}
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
