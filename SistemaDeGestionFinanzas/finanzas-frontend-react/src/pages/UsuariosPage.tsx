import { useEffect, useState } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { User } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function UsuariosPage() {
    const { roles } = useAuth();
    const isAdmin = roles.includes('Administrador');

    const [usuarios, setUsuarios] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUsuarios = async () => {
        try {
            const res = await api.get('/usuarios');
            setUsuarios(res.data);
        } catch (err) {
            console.error('Error fetching usuarios', err);
        } finally {
            setLoading(false);
        }
    };

    const cambiarRol = async (id: number, nuevoRol: string) => {
        try {
            await api.put(`/usuarios/${id}/rol`, { nombre_rol: nuevoRol });
            fetchUsuarios(); // Recargar la tabla
        } catch (err) {
            console.error('Error al cambiar rol', err);
            alert('No se pudo cambiar el rol');
        }
    };

    useEffect(() => {
        fetchUsuarios();
    }, []);

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-8 overflow-auto">
                <div className="flex items-center gap-3 mb-8">
                    <div className="bg-brand-600/20 p-3 rounded-xl border border-brand-500/30">
                        <User className="text-brand-600 w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">Gestión de Usuarios</h2>
                        <p className="text-sm text-slate-500">Administra los accesos y roles del sistema.</p>
                    </div>
                </div>

                {loading ? <div className="text-center py-10 text-slate-400">Cargando...</div> : (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-slate-50 border-b border-slate-200">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">ID</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Usuario</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Nombre Completo</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Correo</th>
                                        <th className="px-5 py-3 font-semibold text-slate-500 text-xs uppercase">Roles</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {usuarios.length === 0 ? (
                                        <tr><td colSpan={5} className="text-center py-10 text-slate-400">No hay usuarios registrados.</td></tr>
                                    ) : usuarios.map((u) => (
                                        <tr key={u.id_usuario} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                                            <td className="px-5 py-3 text-slate-600 font-mono text-xs">#{u.id_usuario}</td>
                                            <td className="px-5 py-3 font-medium text-slate-800">{u.nombre_usuario}</td>
                                            <td className="px-5 py-3 text-slate-600">{u.nombres_usuario} {u.apellidos_usuario}</td>
                                            <td className="px-5 py-3 text-slate-600">{u.correo_electronico}</td>
                                            <td className="px-5 py-3">
                                                <div className="flex items-center gap-2">
                                                    {isAdmin ? (
                                                        <select
                                                            value={u.nombre_rol || 'Sin rol'}
                                                            onChange={(e) => cambiarRol(u.id_usuario, e.target.value)}
                                                            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-lg focus:ring-brand-500 focus:border-brand-500 block p-2 outline-none transition-colors"
                                                        >
                                                            <option value="Administrador">Administrador</option>
                                                            <option value="Analista">Analista</option>
                                                            <option value="Cajero">Cajero</option>
                                                            <option value="Sin rol">Sin rol</option>
                                                        </select>
                                                    ) : (
                                                        <span className="px-3 py-1 text-xs font-semibold bg-brand-500/10 text-brand-600 rounded-lg">
                                                            {u.nombre_rol || 'Sin rol'}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
