import React, { useEffect, useMemo, useState } from "react";
import { api } from "../api/axios";
import { AxiosError } from "axios";

type Transaccion = {
  id_transaccion: number;
  id_cuenta: number;
  id_categoria: number;
  tipo_transaccion: "ingreso" | "gasto";
  monto_transaccion: number;
  fecha_transaccion: string;
  descripcion_transaccion: string | null;
  nombre_cuenta?: string;
  nombre_categoria?: string;
};

type Cuenta = {
  id_cuenta: number;
  nombre_cuenta: string;
};

type Categoria = {
  id_categoria: number;
  nombre_categoria: string;
  tipo_categoria: "ingreso" | "gasto";
};

type ApiError = {
  mensaje?: string;
  message?: string;
};

const formatCurrency = (value: number, currency: string = "BOB") => {
  return new Intl.NumberFormat("es-BO", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(value);
};

const formatDate = (dateString: string) =>
  new Date(dateString).toLocaleDateString("es-BO");

const TransaccionesPage: React.FC = () => {
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [idCuenta, setIdCuenta] = useState<number>(0);
  const [idCategoria, setIdCategoria] = useState<number>(0);
  const [tipo, setTipo] = useState<"ingreso" | "gasto">("ingreso");
  const [monto, setMonto] = useState(0);
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [descripcion, setDescripcion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ➜ Categorías filtradas por el tipo seleccionado
  const categoriasFiltradas = useMemo(
    () => categorias.filter((c) => c.tipo_categoria === tipo),
    [categorias, tipo]
  );

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const [resTrans, resCuentas, resCategorias] = await Promise.all([
        api.get<Transaccion[]>("/transacciones"),
        api.get<Cuenta[]>("/cuentas"),
        api.get<Categoria[]>("/categorias"),
      ]);

      setTransacciones(resTrans.data);
      setCuentas(resCuentas.data);
      setCategorias(resCategorias.data);

      // Cuenta por defecto
      if (resCuentas.data.length > 0 && !idCuenta) {
        setIdCuenta(resCuentas.data[0].id_cuenta);
      }

      // Categoría por defecto según el tipo actual
      const catsTipoActual = resCategorias.data.filter(
        (c) => c.tipo_categoria === tipo
      );
      if (catsTipoActual.length > 0 && !idCategoria) {
        setIdCategoria(catsTipoActual[0].id_categoria);
      }

      setError(null);
    } catch (err) {
      console.error("Error cargando datos:", err);
      const error = err as AxiosError<ApiError>;
      setError(
        error.response?.data?.mensaje ||
          error.response?.data?.message ||
          "Error al cargar datos"
      );
    }
  };

  // ➜ Cada vez que cambia el tipo o la lista filtrada,
  // aseguramos que idCategoria pertenezca a ese tipo
  useEffect(() => {
    if (categoriasFiltradas.length === 0) {
      setIdCategoria(0);
      return;
    }

    const existeEnFiltro = categoriasFiltradas.some(
      (c) => c.id_categoria === idCategoria
    );

    if (!existeEnFiltro) {
      setIdCategoria(categoriasFiltradas[0].id_categoria);
    }
  }, [categoriasFiltradas, idCategoria]);

  const crear = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idCuenta || !idCategoria || monto <= 0) {
      setError("Completa todos los campos correctamente");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await api.post("/transacciones", {
        id_cuenta: idCuenta,
        id_categoria: idCategoria,
        tipo_transaccion: tipo,
        monto_transaccion: monto,
        fecha_transaccion: fecha,
        descripcion_transaccion: descripcion || null,
      });
      setMonto(0);
      setDescripcion("");
      setFecha(new Date().toISOString().split("T")[0]);
      await cargarDatos();
    } catch (err) {
      const error = err as AxiosError<ApiError>;
      setError(
        error.response?.data?.mensaje ||
          error.response?.data?.message ||
          "Error al crear transacción"
      );
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar esta transacción?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/transacciones/${id}`);
      await cargarDatos();
    } catch (err) {
      const error = err as AxiosError<ApiError>;
      setError(
        error.response?.data?.mensaje ||
          error.response?.data?.message ||
          "Error al eliminar transacción"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
          Transacciones
        </h1>
        <p className="text-slate-300 mt-2 text-lg">
          Registra y gestiona tus ingresos y gastos
        </p>
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl flex items-center gap-2 animate-shake">
          <svg
            className="w-5 h-5 flex-shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
          {error}
        </div>
      )}

      {/* Formulario de Creación */}
      <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300">
        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
          <div className="w-1 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
          Nueva Transacción
        </h2>
        <form
          onSubmit={crear}
          className="grid grid-cols-1 md:grid-cols-6 gap-4"
        >
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Tipo
            </label>
            <select
              value={tipo}
              onChange={(e) =>
                setTipo(e.target.value as "ingreso" | "gasto")
              }
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner"
            >
              <option value="ingreso">Ingreso</option>
              <option value="gasto">Gasto</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Cuenta
            </label>
            <select
              value={idCuenta}
              onChange={(e) => setIdCuenta(parseInt(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner"
              required
            >
              {cuentas.map((c) => (
                <option key={c.id_cuenta} value={c.id_cuenta}>
                  {c.nombre_cuenta}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Categoría
            </label>
            <select
              value={idCategoria}
              onChange={(e) => setIdCategoria(parseInt(e.target.value))}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner"
              required
            >
              {categoriasFiltradas.map((c) => (
                <option key={c.id_categoria} value={c.id_categoria}>
                  {c.nombre_categoria}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Monto
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={monto}
              onChange={(e) =>
                setMonto(parseFloat(e.target.value) || 0)
              }
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner"
              placeholder="0.00"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Fecha
            </label>
            <input
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900/60 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500/50 transition-all shadow-inner"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-purple-500 via-pink-500 to-rose-500 hover:from-purple-600 hover:via-pink-600 hover:to-rose-600 font-bold text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-500/40 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-5 w-5"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Guardando...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Agregar
                </span>
              )}
            </button>
          </div>
        </form>
        <div className="mt-4">
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Descripción
          </label>
          <input
            type="text"
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            placeholder="Descripción opcional"
          />
        </div>
      </div>

      {/* Lista de Transacciones */}
      <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-700/50 bg-gradient-to-r from-slate-800/50 to-slate-900/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-rose-500 to-orange-500 rounded-full"></div>
            Historial de Transacciones
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Fecha
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Tipo
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Cuenta
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Categoría
                </th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">
                  Descripción
                </th>
                <th className="text-right py-3 px-6 text-slate-400 font-medium">
                  Monto
                </th>
                <th className="text-right py-3 px-6 text-slate-400 font-medium">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody>
              {transacciones.map((t) => (
                <tr
                  key={t.id_transaccion}
                  className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors"
                >
                  <td className="py-4 px-6 text-white">
                    {formatDate(t.fecha_transaccion)}
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        t.tipo_transaccion === "ingreso"
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {t.tipo_transaccion === "ingreso"
                        ? "Ingreso"
                        : "Gasto"}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-300">
                    {t.nombre_cuenta || `Cuenta ${t.id_cuenta}`}
                  </td>
                  <td className="py-4 px-6 text-slate-300">
                    {t.nombre_categoria || `Categoría ${t.id_categoria}`}
                  </td>
                  <td className="py-4 px-6 text-slate-400">
                    {t.descripcion_transaccion || "-"}
                  </td>
                  <td
                    className={`py-4 px-6 text-right font-semibold ${
                      t.tipo_transaccion === "ingreso"
                        ? "text-emerald-400"
                        : "text-red-400"
                    }`}
                  >
                    {t.tipo_transaccion === "ingreso" ? "+" : "-"}
                    {formatCurrency(Number(t.monto_transaccion))}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => eliminar(t.id_transaccion)}
                        disabled={loading}
                        className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 text-sm font-medium transition-all hover:scale-105 disabled:opacity-50 flex items-center gap-1"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                          />
                        </svg>
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {transacciones.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No hay transacciones registradas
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

export default TransaccionesPage;
