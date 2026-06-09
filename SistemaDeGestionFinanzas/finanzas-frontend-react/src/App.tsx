import * as React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import CategoriasPage from './pages/CategoriasPage';
import CuentasPage from './pages/CuentasPage';
import TransaccionesPage from './pages/TransaccionesPage';
import AccesosPage from './pages/AccesosPage';
import PresupuestosPage from './pages/PresupuestosPage';
import MetasAhorroPage from './pages/MetasAhorroPage';
import PerfilPage from './pages/PerfilPage';
import UsuariosPage from './pages/UsuariosPage';
import AuditoriaCambiosPage from './pages/AuditoriaCambiosPage';
import TransferenciasPage from './pages/TransferenciasPage';
import Chatbot from './components/Chatbot';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans antialiased">
          <Routes>
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/registro" element={<PublicRoute><RegisterPage /></PublicRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
            <Route path="/categorias" element={<ProtectedRoute><CategoriasPage /></ProtectedRoute>} />
            <Route path="/cuentas" element={<ProtectedRoute><CuentasPage /></ProtectedRoute>} />
            <Route path="/transacciones" element={<ProtectedRoute><TransaccionesPage /></ProtectedRoute>} />
            <Route path="/accesos" element={<ProtectedRoute><AccesosPage /></ProtectedRoute>} />
            <Route path="/presupuestos" element={<ProtectedRoute><PresupuestosPage /></ProtectedRoute>} />
            <Route path="/metas-ahorro" element={<ProtectedRoute><MetasAhorroPage /></ProtectedRoute>} />
            <Route path="/perfil" element={<ProtectedRoute><PerfilPage /></ProtectedRoute>} />
            <Route path="/usuarios" element={<ProtectedRoute><UsuariosPage /></ProtectedRoute>} />
            <Route path="/auditoria-cambios" element={<ProtectedRoute><AuditoriaCambiosPage /></ProtectedRoute>} />
            <Route path="/transferencias" element={<ProtectedRoute><TransferenciasPage /></ProtectedRoute>} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Routes>
          <Chatbot />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
