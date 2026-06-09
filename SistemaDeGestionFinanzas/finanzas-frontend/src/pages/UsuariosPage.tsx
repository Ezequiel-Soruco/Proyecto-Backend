import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { AxiosError } from "axios";

type Usuario = {
  id_usuario: number;
  nombres_usuario: string;
  apellidos_usuario: string;
  nombre_usuario: string;
  correo_electronico: string;
  estado_usuario: string;
};

const UsuariosPage: React.FC = () => {
  const { usuario } = useAuth(); // aquí viene el usuario logueado (nana, admin, etc.)
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // para editar
  const [editando, setEditando] = useState<Usuario | null>(null);

  const esAdmin = usuario?.roles?.includes("Administrador");

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const cargarUsuarios = async () => {
    try {
      setLoading(true);
      const response = await api.get<Usuario[]>("/usuarios");
      const usuariosOrdenados = (response.data || []).sort((a, b) => a.id_usuario - b.id_usuario);
      setUsuarios(usuariosOrdenados);
      setError(null);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
      const err = error as AxiosError;
      if (err.response?.status === 403) {
        setError("No tienes permisos para ver esta página");
      } else {
        setError("Error al cargar usuarios");
      }
    } finally {
      setLoading(false);
    }
  };

  const empezarEdicion = (u: Usuario) => {
    setEditando(u);
  };

  const guardarEdicion = async () => {
    if (!editando) return;
    try {
      await api.put(`/usuarios/${editando.id_usuario}`, {
        nombres_usuario: editando.nombres_usuario,
        apellidos_usuario: editando.apellidos_usuario,
        correo_electronico: editando.correo_electronico,
        estado_usuario: editando.estado_usuario,
      });

      await cargarUsuarios();
      setEditando(null);
    } catch (error) {
      console.error("Error actualizando usuario:", error);
      alert("No se pudo guardar los cambios");
    }
  };

  const eliminarUsuario = async (id: number) => {
    const confirmar = window.confirm("¿Seguro que quieres desactivar/eliminar este usuario?");
    if (!confirmar) return;

    try {
      await api.delete(`/usuarios/${id}`);
      await cargarUsuarios();
    } catch (error) {
      console.error("Error eliminando usuario:", error);
      alert("No se pudo eliminar");
    }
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
        <h1 className="text-3xl font-bold text-white">Usuarios</h1>
        <p className="text-slate-400 mt-1">Gestiona los usuarios del sistema</p>
      </div>

      {/* Lista de Usuarios */}
      <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
        <div className="p-6 border-b border-slate-700">
          <h2 className="text-xl font-semibold text-white">
            Lista de Usuarios Activos
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  ID
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Nombres
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Apellidos
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Usuario
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Correo
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Estado
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr
                  key={u.id_usuario}
                  className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                >
                  <td className="py-4 px-6 text-white">{u.id_usuario}</td>
                  <td className="py-4 px-6 text-white">{u.nombres_usuario}</td>
                  <td className="py-4 px-6 text-white">{u.apellidos_usuario}</td>
                  <td className="py-4 px-6 text-slate-300 font-medium">
                    {u.nombre_usuario}
                  </td>
                  <td className="py-4 px-6 text-slate-300">
                    {u.correo_electronico}
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${u.estado_usuario === "activo"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-red-500/20 text-red-400"
                        }`}
                    >
                      {u.estado_usuario}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {esAdmin && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => empezarEdicion(u)}
                          className="px-4 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 text-sm font-medium transition-all hover:scale-105 flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Editar

                        </button>
                        <button
                          onClick={() => eliminarUsuario(u.id_usuario)}
                          className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-1"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Eliminar
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {usuarios.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-slate-400"
                  >
                    No hay usuarios registrados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDICIÓN */}
      {editando && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 p-6 rounded-xl w-full max-w-md border border-slate-700">
            <h2 className="text-xl font-semibold text-white mb-4">
              Editar Usuario #{editando.id_usuario}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-slate-300 text-sm">Nombres</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded bg-slate-700 text-white"
                  value={editando.nombres_usuario}
                  onChange={(e) =>
                    setEditando({
                      ...editando,
                      nombres_usuario: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-slate-300 text-sm">Apellidos</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded bg-slate-700 text-white"
                  value={editando.apellidos_usuario}
                  onChange={(e) =>
                    setEditando({
                      ...editando,
                      apellidos_usuario: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-slate-300 text-sm">Correo</label>
                <input
                  className="w-full mt-1 px-3 py-2 rounded bg-slate-700 text-white"
                  value={editando.correo_electronico}
                  onChange={(e) =>
                    setEditando({
                      ...editando,
                      correo_electronico: e.target.value,
                    })
                  }
                />
              </div>

              <div>
                <label className="text-slate-300 text-sm">Estado</label>
                <select
                  className="w-full mt-1 px-3 py-2 rounded bg-slate-700 text-white"
                  value={editando.estado_usuario}
                  onChange={(e) =>
                    setEditando({
                      ...editando,
                      estado_usuario: e.target.value,
                    })
                  }
                >
                  <option value="activo">activo</option>
                  <option value="inactivo">inactivo</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setEditando(null)}
                className="px-4 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={guardarEdicion}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsuariosPage;
