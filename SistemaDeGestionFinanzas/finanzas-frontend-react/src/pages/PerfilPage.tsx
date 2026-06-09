import { useState, useEffect } from 'react';
import api from '../api/axios';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../contexts/AuthContext';
import { User, KeyRound, Save, CheckCircle2 } from 'lucide-react';

export default function PerfilPage() {
    const { usuario, id_usuario, updateUsuario } = useAuth();
    const [nombres, setNombres] = useState('');
    const [apellidos, setApellidos] = useState('');
    const [contrasenaNueva, setContrasenaNueva] = useState('');
    const [contrasenaActual, setContrasenaActual] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');



    useEffect(() => {
        if (!id_usuario) return;
        const fetchProfile = async () => {
            try {
                const res = await api.get(`/usuarios/${id_usuario}/perfil`);
                if (res.data) {
                    setNombres(res.data.nombres_usuario || '');
                    setApellidos(res.data.apellidos_usuario || '');
                }
            } catch (err) {
                console.error("Error cargando perfil", err);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id_usuario]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setSuccess('');
        setError('');
        try {
            const payload: any = {};
            if (nombres.trim()) payload.nombres_usuario = nombres.trim();
            if (apellidos.trim()) payload.apellidos_usuario = apellidos.trim();
            if (contrasenaNueva.trim()) {
                if (!contrasenaActual.trim()) {
                    setError('Ingresá tu contraseña actual para cambiarla.');
                    setSaving(false);
                    return;
                }
                payload.contrasena_actual = contrasenaActual.trim();
                payload.contrasena_nueva = contrasenaNueva.trim();
            }

            const res = await api.put(`/usuarios/${id_usuario}/perfil`, payload);
            if (res.data.nombre_usuario) {
                updateUsuario(res.data.nombre_usuario);
            }
            setSuccess('Perfil actualizado exitosamente.');
            setContrasenaNueva('');
            setContrasenaActual('');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al actualizar el perfil.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10 overflow-auto">
                <div className="max-w-lg mx-auto">
                    <h2 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                        <User className="text-brand-500" /> Mi Perfil
                    </h2>
                    <p className="text-slate-500 mb-8">Actualizá tu información personal y contraseña.</p>

                    {/* Avatar */}
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-16 h-16 rounded-full bg-brand-600 flex items-center justify-center text-white text-2xl font-bold uppercase">
                            {usuario?.charAt(0)}
                        </div>
                        <div>
                            <p className="font-bold text-slate-800 text-lg">{usuario}</p>
                            <p className="text-sm text-slate-500">ID de usuario: {id_usuario}</p>
                        </div>
                    </div>

                    {success && (
                        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-lg mb-6 text-sm">
                            <CheckCircle2 className="w-4 h-4" /> {success}
                        </div>
                    )}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSave} className="space-y-5">
                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <User className="w-4 h-4 text-brand-500" /> Datos Personales
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-slate-700 block mb-1">Nombres</label>
                                    <input type="text" value={nombres} onChange={e => setNombres(e.target.value)}
                                        placeholder="Dejá vacío para no cambiar"
                                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-700 block mb-1">Apellidos</label>
                                    <input type="text" value={apellidos} onChange={e => setApellidos(e.target.value)}
                                        placeholder="Dejá vacío para no cambiar"
                                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
                                <KeyRound className="w-4 h-4 text-brand-500" /> Cambiar Contraseña
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-slate-700 block mb-1">Contraseña actual</label>
                                    <input type="password" value={contrasenaActual} onChange={e => setContrasenaActual(e.target.value)}
                                        placeholder="Requerida solo si cambiás la contraseña"
                                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-slate-700 block mb-1">Nueva contraseña</label>
                                    <input type="password" value={contrasenaNueva} onChange={e => setContrasenaNueva(e.target.value)}
                                        placeholder="Mínimo 6 caracteres"
                                        className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-300" />
                                </div>
                            </div>
                        </div>

                        <button type="submit" disabled={saving}
                            className="w-full flex items-center justify-center gap-2 bg-brand-600 text-white py-3 rounded-xl font-medium hover:bg-brand-700 transition-colors disabled:opacity-60">
                            <Save className="w-4 h-4" />
                            {saving ? 'Guardando...' : 'Guardar Cambios'}
                        </button>
                    </form>
                </div>
            </main>
        </div>
    );
}
