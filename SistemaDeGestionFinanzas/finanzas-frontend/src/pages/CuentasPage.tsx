import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { AxiosError } from "axios";

type Cuenta = {
  id_cuenta: number;
  nombre_cuenta: string;
  tipo_cuenta: string;
  codigo_moneda: string;
  saldo_inicial_cuenta: number;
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

const CuentasPage: React.FC = () => {
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState<"banco" | "caja" | "otro">("banco");
  const [moneda, setMoneda] = useState("BOB");
  const [saldoInicial, setSaldoInicial] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = async () => {
    try {
      setError(null);
      const response = await api.get<Cuenta[]>("/cuentas");
      const cuentasOrdenadas = (response.data || []).sort((a, b) => a.id_cuenta - b.id_cuenta);
      setCuentas(cuentasOrdenadas);
    } catch (err) {
      console.error("Error cargando cuentas:", err);
      const error = err as AxiosError<ApiError>;
      setError(error.response?.data?.mensaje || error.response?.data?.message || "Error al cargar cuentas");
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
      await api.post("/cuentas", {
        nombre_cuenta: nombre,
        tipo_cuenta: tipo,
        codigo_moneda: moneda,
        saldo_inicial_cuenta: saldoInicial,
      });
      setNombre("");
      setTipo("banco");
      setMoneda("BOB");
      setSaldoInicial(0);
      await cargar();
    } catch (err) {
      const error = err as AxiosError<ApiError>;
      setError(error.response?.data?.mensaje || error.response?.data?.message || "Error al crear cuenta");
    } finally {
      setLoading(false);
    }
  };

  const eliminar = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar esta cuenta?")) return;
    setLoading(true);
    setError(null);
    try {
      await api.delete(`/cuentas/${id}`);
      await cargar();
    } catch (err) {
      const error = err as AxiosError<ApiError>;
      setError(error.response?.data?.mensaje || error.response?.data?.message || "Error al eliminar cuenta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
          Cuentas
        </h1>
        <p className="text-slate-300 mt-2 text-lg">Gestiona tus cuentas bancarias y de caja</p>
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
          <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-cyan-500 rounded-full"></div>
          Nueva Cuenta
        </h2>
        <form onSubmit={crear} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Nombre</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Ej: Banco BNB"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Tipo</label>
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as "banco" | "caja" | "otro")}
              className="w-full px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="banco">Banco</option>
              <option value="caja">Caja</option>
              <option value="otro">Otro</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Moneda</label>
            <select
              value={moneda}
              onChange={(e) => setMoneda(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="BOB">BOB</option>
              <option value="USD">USD</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Saldo Inicial</label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={saldoInicial}
              onChange={(e) => setSaldoInicial(parseFloat(e.target.value) || 0)}
              className="w-full px-4 py-2 rounded-lg bg-slate-900/50 border border-slate-700 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="0.00"
              required
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 via-cyan-500 to-teal-500 hover:from-blue-600 hover:via-cyan-600 hover:to-teal-600 font-bold text-white shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/40 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:transform-none"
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

      {/* Lista de Cuentas */}
      <div className="bg-slate-800/60 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-6 border-b border-slate-700/50 bg-gradient-to-r from-slate-800/50 to-slate-900/50">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <div className="w-1 h-6 bg-gradient-to-b from-indigo-500 to-purple-500 rounded-full"></div>
            Lista de Cuentas
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">ID</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Nombre</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Tipo</th>
                <th className="text-left py-3 px-6 text-slate-400 font-medium">Moneda</th>
                <th className="text-right py-3 px-6 text-slate-400 font-medium">Saldo Inicial</th>
                <th className="text-right py-3 px-6 text-slate-400 font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cuentas.map((c) => (
                <tr key={c.id_cuenta} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                  <td className="py-4 px-6 text-white">{c.id_cuenta}</td>
                  <td className="py-4 px-6 text-white font-medium">{c.nombre_cuenta}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-500/20 text-blue-400 capitalize">
                      {c.tipo_cuenta}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-slate-300">{c.codigo_moneda}</td>
                  <td className="py-4 px-6 text-right font-semibold text-white">
                    {formatCurrency(Number(c.saldo_inicial_cuenta) || 0, c.codigo_moneda)}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => eliminar(c.id_cuenta)}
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
                </tr>
              ))}
              {cuentas.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No hay cuentas registradas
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

export default CuentasPage;

