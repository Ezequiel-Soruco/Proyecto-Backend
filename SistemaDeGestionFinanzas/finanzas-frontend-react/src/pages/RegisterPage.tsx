import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, ShieldCheck } from 'lucide-react';
import api from '../api/axios';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        nombres_usuario: '',
        apellidos_usuario: '',
        correo_electronico: '',
        nombre_usuario: '',
        contrasena: '',
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Función para calcular reactivamente la seguridad visual en front (refleja el back)
    const getSecurityScore = (pass: string) => {
        if (!pass) return { score: 0, label: '', color: 'bg-slate-200' };
        let s = 0;
        if (/[A-Z]/.test(pass)) s++;
        if (/[a-z]/.test(pass)) s++;
        if (/[0-9]/.test(pass)) s++;
        if (/[^A-Za-z0-9]/.test(pass)) s++;
        if (pass.length >= 8) s++;

        if (s <= 2) return { score: 33, label: 'Débil', color: 'bg-red-500' };
        if (s === 3 || s === 4) return { score: 66, label: 'Intermedia', color: 'bg-amber-500' };
        return { score: 100, label: 'Fuerte', color: 'bg-emerald-500' };
    };

    const security = getSecurityScore(formData.contrasena);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            const resp = await api.post('/usuarios/registro', formData);
            setSuccess(`Registro exitoso. Tu contraseña fue evaluada como: ${resp.data.nivel_seguridad}. Redirigiendo al login...`);
            setTimeout(() => navigate('/login'), 3500);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error en el registro');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-slate-900 p-6 text-white text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-400 via-brand-500 to-emerald-400"></div>
                    <UserPlus className="w-10 h-10 mx-auto mb-2 text-emerald-400" />
                    <h2 className="text-2xl font-bold tracking-tight">Crear Nueva Cuenta</h2>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-4">
                    {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
                    {success && <div className="bg-emerald-50 text-emerald-700 p-3 rounded-lg text-sm flex gap-2 items-center"><ShieldCheck className="w-5 h-5" /> {success}</div>}

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wider">Nombres</label>
                            <input type="text" name="nombres_usuario" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none" onChange={handleChange} />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wider">Apellidos</label>
                            <input type="text" name="apellidos_usuario" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none" onChange={handleChange} />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wider">Correo Electrónico</label>
                        <input type="email" name="correo_electronico" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none" onChange={handleChange} />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wider">Nombre de Usuario (Alias)</label>
                        <input type="text" name="nombre_usuario" required className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none" onChange={handleChange} />
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1 uppercase tracking-wider">Contraseña de Seguridad</label>
                        <input type="password" name="contrasena" required minLength={6} className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none mb-2" onChange={handleChange} placeholder="Mínimo 6 caracteres" />

                        <div className="mt-1">
                            <div className="flex justify-between items-center mb-1">
                                <span className="text-xs text-slate-500">Nivel de Fortaleza</span>
                                <span className={`text-xs font-bold ${security.label === 'Fuerte' ? 'text-emerald-600' : security.label === 'Débil' ? 'text-red-600' : 'text-amber-600'}`}>{security.label}</span>
                            </div>
                            <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                                <div className={`h-1.5 rounded-full transition-all duration-300 ${security.color}`} style={{ width: `${security.score}%` }}></div>
                            </div>
                            <p className="text-[10px] text-slate-400 mt-2">Para una contraseña fuerte usa: mayúsculas, minúsculas, números, símbolos y más de 8 caracteres.</p>
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3.5 px-4 rounded-lg transition-colors mt-6 disabled:opacity-50">
                        {loading ? 'Creando cuenta...' : 'Completar Registro'}
                    </button>

                    <p className="text-center text-sm text-slate-500 mt-4">
                        ¿Ya tienes cuenta? <Link to="/login" className="text-emerald-600 font-semibold hover:underline">Inicia sesión</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
