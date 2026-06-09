import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { AxiosError } from "axios";

type Sesion = {
  id_sesion: string;
  id_usuario: number;
  nombre_usuario: string;
  direccion_ip?: string;
  nombre_navegador?: string;
  agente_usuario?: string;
  fecha_hora_ingreso: string;
  fecha_hora_salida?: string;
};

const SesionesPage: React.FC = () => {
  // const { usuario } = useAuth(); // unused
  const [sesiones, setSesiones] = useState<Sesion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    cargarSesiones();
  }, []);

  const cargarSesiones = async () => {
    try {
      setLoading(true);
      const response = await api.get<Sesion[]>("/auth/sesiones");
      setSesiones(response.data);
    } catch (error) {
      console.error("Error cargando sesiones:", error);
      const err = error as AxiosError;
      if (err.response?.status === 403) {
        setError("No tienes permisos para ver esta página");
      } else {
        setError("Error al cargar sesiones");
      }
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("es-BO");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-white">Logs de Acceso</h1>
        <p className="text-slate-400 mt-1">Historial de sesiones de usuarios</p>
      </div>

      {/* Lista de Sesiones */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-white">Registro de Sesiones</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Usuario</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">IP</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Navegador</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Ingreso</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Salida</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {sesiones.map((s) => (
                <tr key={s.id_sesion} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                  <td className="py-4 px-6 text-white font-medium">{s.nombre_usuario}</td>
                  <td className="py-4 px-6 text-slate-300 text-sm">{s.direccion_ip || "-"}</td>
                  <td className="py-4 px-6 text-slate-300 text-sm">{s.nombre_navegador || s.agente_usuario?.substring(0, 30) || "-"}</td>
                  <td className="py-4 px-6 text-slate-300 text-sm">{formatDate(s.fecha_hora_ingreso)}</td>
                  <td className="py-4 px-6 text-slate-300 text-sm">
                    {s.fecha_hora_salida ? formatDate(s.fecha_hora_salida) : "-"}
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${s.fecha_hora_salida
                        ? "bg-slate-500/20 text-slate-400"
                        : "bg-emerald-500/20 text-emerald-400"
                        }`}
                    >
                      {s.fecha_hora_salida ? "Cerrada" : "Activa"}
                    </span>
                  </td>
                </tr>
              ))}
              {sesiones.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No hay sesiones registradas
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SesionesPage;
