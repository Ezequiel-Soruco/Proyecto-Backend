// src/router/AppRouter.tsx
import React, { ReactElement } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import MainLayout from "../components/MainLayout";
import LoginPage from "../pages/LoginPage";
import RegistroPage from "../pages/RegistroPage";
import DashboardPage from "../pages/DashboardPage";
import CategoriasPage from "../pages/CategoriasPage";
import CuentasPage from "../pages/CuentasPage";
import TransaccionesPage from "../pages/TransaccionesPage";
import ReportesPage from "../pages/ReportesPage";
import UsuariosPage from "../pages/UsuariosPage";
import SesionesPage from "../pages/SesionesPage";
import NotFoundPage from "../pages/NotFoundPage";

type PrivateRouteProps = {
  children: ReactElement;
};

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

type AdminRouteProps = {
  children: ReactElement;
};

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { token, usuario } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  const isAdmin = usuario?.roles?.includes("Administrador") || usuario?.roles?.includes("Admin");
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

const AppRouter: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login y Registro sueltos, sin protección */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroPage />} />

        {/* Rutas principales con protección */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          {/* /  -> Dashboard */}
          <Route index element={<DashboardPage />} />
          {/* /dashboard */}
          <Route path="dashboard" element={<DashboardPage />} />
          {/* /transacciones */}
          <Route path="transacciones" element={<TransaccionesPage />} />
          {/* /cuentas */}
          <Route path="cuentas" element={<CuentasPage />} />
          {/* /categorias */}
          <Route path="categorias" element={<CategoriasPage />} />
          {/* /reportes */}
          <Route path="reportes" element={<ReportesPage />} />
          {/* Rutas de administración */}
          <Route
            path="usuarios"
            element={
              <AdminRoute>
                <UsuariosPage />
              </AdminRoute>
            }
          />
          <Route
            path="sesiones"
            element={
              <AdminRoute>
                <SesionesPage />
              </AdminRoute>
            }
          />
        </Route>

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
