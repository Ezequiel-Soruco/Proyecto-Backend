import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { AxiosError } from "axios";

type Categoria = {
  id_categoria: number;
  nombre_categoria: string;
  tipo_categoria: "ingreso" | "gasto";
  color_hex_categoria: string;
};

interface BackendResponse {
  mensaje?: string;
}

const CategoriasPage: React.FC = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<"ingreso" | "gasto">("ingreso");
  const [color, setColor] = useState("#22c55e");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editNombre, setEditNombre] = useState("");
  const [editTipo, setEditTipo] = useState<"ingreso" | "gasto">("ingreso");
  const [editColor, setEditColor] = useState("#22c55e");

  const cargar = async () => {
    try {
      setError(null);
      const response = await api.get<Categoria[]>("/categorias");
      const sorted = (response.data || []).sort((a, b) => a.id_categoria - b.id_categoria);
      setCategorias(sorted);
    } catch (error) {
      console.error("Error cargando categorías:", error);
      const err = error as AxiosError<BackendResponse>;
      setError(err.response?.data?.mensaje || "Error al cargar categorías");
    }
  };

  useEffect(() => {
    cargar();
  }, [loading]);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setError("El nombre es requerido");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post("/categorias", {
        nombre_categoria: nombre,
        tipo_categoria: tipo,
        color_hex_categoria: color,
      });
      setNombre("");
      setColor("#22c55e");
      await cargar();
    } catch (error) {
      const err = error as AxiosError<BackendResponse>;
      setError(err.response?.data?.mensaje || "Error al crear categoría");
    } finally {
      setLoading(false);
    }
  };

  const iniciarEdicion = (cat: Categoria) => {
    setEditingId(cat.id_categoria);
    setEditNombre(cat.nombre_categoria);
    setEditTipo(cat.tipo_categoria);
    setEditColor(cat.color_hex_categoria);
  };

  const cancelarEdicion = () => {
    setEditingId(null);
    setEditNombre("");
    setEditTipo("ingreso");
    setEditColor("#22c55e");
  };

  const actualizar = async (id: number) => {
    if (!editNombre.trim()) {
      setError("El nombre es requerido");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.put(`/categorias/${id}`, {
        nombre_categoria: editNombre,
        tipo_categoria: editTipo,
        color_hex_categoria: editColor,
      });
      cancelarEdicion();
      await cargar();
    } catch (error) {
      const err = error as AxiosError<BackendResponse>;
      setError(err.response?.data?.mensaje || "Error al actualizar categoría");
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar esta categoría?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/categorias/${id}`);
      await cargar();
    } catch (error) {
      const err = error as AxiosError<BackendResponse>;
      setError(err.response?.data?.mensaje || "Error al eliminar categoría");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
          Categorías
        </h1>
        <p className="text-slate-300 mt-2 text-lg">Gestiona tus categorías de ingresos y gastos</p>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl flex items-center gap-2 animate-shake">
          <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      {/* Formulario de Creación */}
      <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full"></div>
          Nueva Categoría
        </h2>
        <form onSubmit={crear} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Nombre</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner"
              placeholder="Ej: Ventas"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Tipo</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as "ingreso" | "gasto")}
              className="w-full px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="ingreso">Ingreso</option>
              <option value="gasto">Gasto</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Color</label>
            <div className="flex gap-2">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-10 w-20 rounded-lg border border-slate-700 cursor-pointer"
              />
              <input
                type="text"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="flex-1 px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="#22c55e"
              />
            </div>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 font-bold text-white shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Guardando...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Agregar
                </span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Lista de Categorías */}
      <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-700/50 bg-gradient-to-r from-slate-800/50 to-slate-900/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
            Lista de Categorías
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">ID</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Nombre</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Tipo</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Color</th>
                <th className="text-right py-3 px-6 text-slate-400 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id_categoria} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                  {editingId === c.id_categoria ? (
                    <>
                      <td className="py-4 px-6 text-white">{c.id_categoria}</td>
                      <td className="py-4 px-6">
                        <input
                          value={editNombre}
                          onChange={(e) => setEditNombre(e.target.value)}
                          className="w-full px-3 py-1 rounded bg-slate-900/50 border border-slate-700 text-white text-sm"
                        />
                      </td>
                      <td className="py-4 px-6">
                        <select
                          value={editTipo}
                          onChange={(e) => setEditTipo(e.target.value as "ingreso" | "gasto")}
                          className="w-full px-3 py-1 rounded bg-slate-900/50 border border-slate-700 text-white text-sm"
                        >
                          <option value="ingreso">Ingreso</option>
                          <option value="gasto">Gasto</option>
                        </select>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={editColor}
                            onChange={(e) => setEditColor(e.target.value)}
                            className="h-8 w-16 rounded border border-slate-700 cursor-pointer"
                          />
                          <input
                            type="text"
                            value={editColor}
                            onChange={(e) => setEditColor(e.target.value)}
                            className="flex-1 px-2 py-1 rounded bg-slate-900/50 border border-slate-700 text-white text-sm"
                          />
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => actualizar(c.id_categoria)}
                            disabled={loading}
                            className="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-600 text-white text-sm disabled:opacity-50"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={cancelarEdicion}
                            className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-sm"
                          >
                            Cancelar
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="py-4 px-6 text-white">{c.id_categoria}</td>
                      <td className="py-4 px-6 text-white font-medium">{c.nombre_categoria}</td>
                      <td className="py-4 px-6">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${c.tipo_categoria === "ingreso"
                            ? "bg-emerald-500/20 text-emerald-400"
                            : "bg-red-500/20 text-red-400"
                            }`}
                        >
                          {c.tipo_categoria === "ingreso" ? "Ingreso" : "Gasto"}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block w-6 h-6 rounded-full border border-slate-600"
                            style={{ backgroundColor: c.color_hex_categoria || "#22c55e" }}
                          />
                          <span className="text-slate-400 text-sm">{c.color_hex_categoria || "#22c55e"}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => iniciarEdicion(c)}
                            className="px-4 py-2 rounded-lg bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 text-sm font-medium transition-all hover:scale-105 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            Editar
                          </button>
                          <button
                            onClick={() => eliminar(c.id_categoria)}
                            disabled={loading}
                            className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-1"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Eliminar
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
              {categorias.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No hay categorías registradas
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

export default CategoriasPage;
