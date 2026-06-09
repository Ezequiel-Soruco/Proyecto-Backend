import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Key, ShieldAlert } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../contexts/AuthContext';

export default function LoginPage() {
    const [usuario, setUsuario] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [captchaText, setCaptchaText] = useState('');
    const [userCaptcha, setUserCaptcha] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    // Navegar al dashboard DESPUÉS de que React actualice el estado de auth
    useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard', { replace: true });
        }
    }, [isAuthenticated]);

    const loadCaptcha = async () => {
        try {
            const res = await api.get('/auth/captcha');
            setCaptchaText(res.data.captcha_text);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        loadCaptcha();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (userCaptcha.toUpperCase() !== captchaText) {
            setError('Captcha incorrecto. Intenta de nuevo.');
            loadCaptcha();
            setUserCaptcha('');
            return;
        }
        setLoading(true);
        setError('');

        try {
            const resp = await api.post('/auth/login', {
                usuario,
                contrasena,
                captchaToken: userCaptcha
            });
            login(resp.data);
            // La navegación la maneja el useEffect de arriba
        } catch (err: any) {
            setError(err.response?.data?.message || 'Error al iniciar sesión');
            loadCaptcha();
            setUserCaptcha('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-brand-600 p-8 text-white text-center">
                    <ShieldAlert className="w-12 h-12 mx-auto mb-4 text-brand-100" />
                    <h2 className="text-3xl font-bold tracking-tight">FinanzasSeguras</h2>
                    <p className="text-brand-100 mt-2">Acceso al Panel de Control</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Usuario o Correo</label>
                        <div className="relative">
                            <input
                                type="text"
                                required
                                className="w-full pl-10 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                value={usuario}
                                onChange={(e) => setUsuario(e.target.value)}
                                placeholder="ej: ezequiel o admin@test.com"
                            />
                            <LogIn className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">Contraseña</label>
                        <div className="relative">
                            <input
                                type="password"
                                required
                                className="w-full pl-10 px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                                value={contrasena}
                                onChange={(e) => setContrasena(e.target.value)}
                                placeholder="••••••••"
                            />
                            <Key className="w-5 h-5 text-slate-400 absolute left-3 top-2.5" />
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Validación de Seguridad
                            <span className="text-xs font-normal text-slate-500 ml-2">(Simulación de Captcha)</span>
                        </label>

                        <div className="flex items-center space-x-4 mb-3">
                            <div className="bg-slate-800 text-white font-mono text-xl tracking-widest px-4 py-2 rounded shadow-inner select-none flex-1 text-center">
                                {captchaText || 'Cargando...'}
                            </div>
                            <button
                                type="button"
                                onClick={loadCaptcha}
                                className="text-xs text-brand-600 hover:text-brand-800 underline"
                            >
                                Recargar
                            </button>
                        </div>

                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 border border-slate-300 rounded-md focus:ring-brand-500 outline-none text-center font-bold tracking-widest uppercase transition-all"
                            value={userCaptcha}
                            onChange={(e) => setUserCaptcha(e.target.value)}
                            placeholder="Escribe el código aquí"
                            maxLength={6}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand-600 hover:bg-brand-500 text-white font-semibold py-3 px-4 rounded-lg transition-colors shadow-md shadow-brand-500/30 disabled:opacity-50"
                    >
                        {loading ? 'Verificando...' : 'Ingresar al Sistema'}
                    </button>

                    <p className="text-center text-sm text-slate-500 mt-4">
                        ¿No tienes cuenta? <Link to="/registro" className="text-brand-600 font-semibold hover:underline">Regístrate aquí</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
