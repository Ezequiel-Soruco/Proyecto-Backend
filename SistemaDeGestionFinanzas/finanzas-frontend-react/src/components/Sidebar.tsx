import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
    LogOut, LayoutDashboard, FileText, SwitchCamera, List,
    ShieldAlert, BadgeCent, Target, PiggyBank, User, MonitorDot
} from 'lucide-react';

export default function Sidebar() {
    const { usuario, roles, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login', { replace: true });
    };

    const getLinkClass = (path: string) => {
        const base = "flex items-center gap-3 w-full p-3 rounded-lg transition-colors text-sm font-medium ";
        if (location.pathname === path) {
            return base + "bg-brand-600 text-white";
        }
        return base + "text-slate-300 hover:bg-slate-800";
    };

    const isAdmin = roles.includes('Administrador');
    const isCajero = roles.includes('Cajero');

    return (
        <aside className="w-full md:w-64 bg-slate-900 text-white flex flex-col min-h-screen">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                <h1 className="text-xl font-bold flex items-center gap-2">
                    <BadgeCent className="text-brand-400" />
                    Finanzas AMA
                </h1>
            </div>

            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                {/* Todos pueden ver el Dashboard */}
                <p className="text-xs uppercase text-slate-500 font-bold mb-2 ml-2 mt-4">General</p>
                <Link to="/dashboard" className={getLinkClass('/dashboard')}>
                    <LayoutDashboard className="w-5 h-5" /> Dashboard
                </Link>

                {isAdmin && (
                    <>
                        <p className="text-xs uppercase text-slate-500 font-bold mb-2 ml-2 mt-6">Finanzas</p>
                        <Link to="/presupuestos" className={getLinkClass('/presupuestos')}>
                            <Target className="w-5 h-5" /> Presupuestos
                        </Link>
                        <Link to="/metas-ahorro" className={getLinkClass('/metas-ahorro')}>
                            <PiggyBank className="w-5 h-5" /> Metas de Ahorro
                        </Link>
                    </>
                )}

                {(isAdmin || isCajero) && (
                    <>
                        <p className="text-xs uppercase text-slate-500 font-bold mb-2 ml-2 mt-6">Operativa</p>
                        {isAdmin && (
                            <Link to="/categorias" className={getLinkClass('/categorias')}>
                                <List className="w-5 h-5" /> Categorías
                            </Link>
                        )}
                        <Link to="/cuentas" className={getLinkClass('/cuentas')}>
                            <SwitchCamera className="w-5 h-5" /> Cuentas Bancarias
                        </Link>
                        <Link to="/transacciones" className={getLinkClass('/transacciones')}>
                            <FileText className="w-5 h-5" /> Transacciones
                        </Link>
                        {/* Cajeros/Admins pueden ver transferencias */}
                        <Link to="/transferencias" className={getLinkClass('/transferencias')}>
                            <SwitchCamera className="w-5 h-5" /> Transferencias
                        </Link>
                    </>
                )}

                {isAdmin && (
                    <>
                        <p className="text-xs uppercase text-slate-500 font-bold mb-2 ml-2 mt-6">Administración</p>
                        <Link to="/usuarios" className={getLinkClass('/usuarios')}>
                            <User className="w-5 h-5" /> Usuarios
                        </Link>
                        <Link to="/accesos" className={getLinkClass('/accesos')}>
                            <ShieldAlert className="w-5 h-5" /> Log de Accesos
                        </Link>
                        <Link to="/auditoria-cambios" className={getLinkClass('/auditoria-cambios')}>
                            <MonitorDot className="w-5 h-5" /> Auditoría de Cambios
                        </Link>
                    </>
                )}
            </nav>

            <div className="p-4 border-t border-slate-800">
                <Link to="/perfil" className="flex items-center gap-3 mb-4 hover:bg-slate-800 rounded-lg p-2 transition-colors">
                    <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white font-bold uppercase shrink-0">
                        {usuario?.charAt(0)}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{usuario}</p>
                        <p className="text-xs text-brand-400 flex items-center gap-1"><User className="w-3 h-3" /> Ver perfil</p>
                    </div>
                </Link>
                <button onClick={handleLogout} className="flex items-center justify-center gap-2 w-full p-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors text-sm font-medium">
                    <LogOut className="w-4 h-4" /> Cerrar Sesión
                </button>
            </div>
        </aside>
    );
}
