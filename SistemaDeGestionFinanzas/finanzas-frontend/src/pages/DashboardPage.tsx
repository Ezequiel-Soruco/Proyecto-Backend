import React, { useEffect, useState } from "react";
import { api } from "../api/axios";
import { AxiosError } from "axios";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type ResumenMensual = {
  anio: number;
  mes: number;
  monto_total_ingresos: number;
  monto_total_gastos: number;
};

type SaldoCuenta = {
  id_cuenta: number;
  nombre_cuenta: string;
  codigo_moneda: string;
  saldo_actual: number;
};

type ChartPoint = {
  mes: string;
  ingresos: number;
  gastos: number;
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

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#06b6d4', '#a855f7'];

const DashboardPage: React.FC = () => {
  const [dataMensual, setDataMensual] = useState<ChartPoint[]>([]);
  const [saldos, setSaldos] = useState<SaldoCuenta[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totales, setTotales] = useState({ ingresos: 0, gastos: 0, balance: 0 });

  useEffect(() => {
    const cargar = async () => {
      try { 
        setError(null);
        const [resMensual, resSaldos] = await Promise.all([
          api.get<ResumenMensual[]>("/reportes/resumen-mensual"),
          api.get<SaldoCuenta[]>("/reportes/saldos-por-cuenta"),
        ]);

        const mapped: ChartPoint[] = (resMensual.data || []).map((r) => ({
          mes: `${String(r.mes || 0).padStart(2, "0")}/${r.anio || 0}`,
          ingresos: Number(r.monto_total_ingresos) || 0,
          gastos: Number(r.monto_total_gastos) || 0,
        }));

        setDataMensual(mapped.reverse());
        setSaldos(Array.isArray(resSaldos.data) ? resSaldos.data : []);

        // Calcular totales
        const totIngresos = (resMensual.data || []).reduce((acc, r) => acc + (Number(r.monto_total_ingresos) || 0), 0);
        const totGastos = (resMensual.data || []).reduce((acc, r) => acc + (Number(r.monto_total_gastos) || 0), 0);
        setTotales({
          ingresos: totIngresos,
          gastos: totGastos,
          balance: totIngresos - totGastos,
        });
      } catch (err) {
        console.error("Error cargando dashboard:", err);
        const error = err as AxiosError<ApiError>;
        setError(error.response?.data?.mensaje || error.response?.data?.message || "Error al cargar los datos del dashboard");
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  const pieData = saldos.map((s) => ({
    name: s.nombre_cuenta || "Sin nombre",
    value: Number(s.saldo_actual) || 0,
  })).filter(item => item.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-emerald-500/30 border-t-emerald-500 mx-auto mb-6"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-full animate-pulse"></div>
            </div>
          </div>
          <p className="text-slate-300 text-lg font-medium mt-4">Cargando datos...</p>
          <p className="text-slate-500 text-sm mt-2">Por favor espera un momento</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Error al cargar</h2>
          <p className="text-red-400 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-extrabold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            Dashboard
          </h1>
          <p className="text-slate-400 text-lg">Resumen financiero general</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-slate-800/80 to-slate-900/80 backdrop-blur-sm rounded-xl border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
          <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse shadow-lg shadow-emerald-500/50"></div>
          <span className="text-sm text-slate-200 font-medium">Sistema activo</span>
        </div>
      </div>

      {/* Cards de Resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card Ingresos */}
        <div className="group relative bg-gradient-to-br from-emerald-500/20 via-emerald-600/10 to-transparent border border-emerald-500/30 rounded-2xl p-6 shadow-xl shadow-emerald-500/10 hover:shadow-2xl hover:shadow-emerald-500/20 transition-all duration-300 transform hover:scale-[1.02] hover:border-emerald-500/50 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-300 text-sm font-semibold uppercase tracking-wider">Total Ingresos</span>
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              </div>
            </div>
            <p className="text-3xl md:text-4xl font-bold text-white mb-2 bg-gradient-to-r from-white to-emerald-100 bg-clip-text text-transparent">
              {formatCurrency(totales.ingresos)}
            </p>
            <p className="text-xs text-emerald-400 flex items-center gap-1.5 font-medium">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              Ingresos totales
            </p>
          </div>
        </div>

        {/* Card Gastos */}
        <div className="group relative bg-gradient-to-br from-red-500/20 via-red-600/10 to-transparent border border-red-500/30 rounded-2xl p-6 shadow-xl shadow-red-500/10 hover:shadow-2xl hover:shadow-red-500/20 transition-all duration-300 transform hover:scale-[1.02] hover:border-red-500/50 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-300 text-sm font-semibold uppercase tracking-wider">Total Gastos</span>
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/30 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M20 12H4" />
                </svg>
              </div>
            </div>
            <p className="text-3xl md:text-4xl font-bold text-white mb-2 bg-gradient-to-r from-white to-red-100 bg-clip-text text-transparent">
              {formatCurrency(totales.gastos)}
            </p>
            <p className="text-xs text-red-400 flex items-center gap-1.5 font-medium">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Gastos totales
            </p>
          </div>
        </div>

        {/* Card Balance */}
        <div className={`group relative bg-gradient-to-br ${totales.balance >= 0 ? 'from-blue-500/20 via-blue-600/10 to-transparent border-blue-500/30 shadow-blue-500/10 hover:shadow-blue-500/20' : 'from-orange-500/20 via-orange-600/10 to-transparent border-orange-500/30 shadow-orange-500/10 hover:shadow-orange-500/20'} rounded-2xl p-6 border shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] ${totales.balance >= 0 ? 'hover:border-blue-500/50' : 'hover:border-orange-500/50'} overflow-hidden sm:col-span-2 lg:col-span-1`}>
          <div className={`absolute inset-0 bg-gradient-to-br ${totales.balance >= 0 ? 'from-blue-500/5' : 'from-orange-500/5'} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-slate-300 text-sm font-semibold uppercase tracking-wider">Balance</span>
              <div className={`w-14 h-14 bg-gradient-to-br ${totales.balance >= 0 ? 'from-blue-500 to-blue-600 shadow-blue-500/30' : 'from-orange-500 to-orange-600 shadow-orange-500/30'} rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <p className={`text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-white ${totales.balance >= 0 ? 'to-blue-100' : 'to-orange-100'} bg-clip-text text-transparent`}>
              {formatCurrency(totales.balance)}
            </p>
            <p className={`text-xs flex items-center gap-1.5 font-medium ${totales.balance >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>
              {totales.balance >= 0 ? (
                <>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Balance positivo
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  Balance negativo
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Barras */}
        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl hover:border-slate-600/50 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-1.5 h-7 bg-gradient-to-b from-emerald-500 via-teal-500 to-cyan-500 rounded-full shadow-lg shadow-emerald-500/30"></div>
              <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                Ingresos vs Gastos Mensuales
              </span>
            </h2>
          </div>
          {dataMensual.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={dataMensual} margin={{ top: 10, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis 
                  dataKey="mes" 
                  stroke="#94a3b8" 
                  fontSize={12}
                  tick={{ fill: '#cbd5e1' }}
                />
                <YAxis 
                  stroke="#94a3b8" 
                  fontSize={12}
                  tick={{ fill: '#cbd5e1' }}
                  tickFormatter={(value) => `$${value.toLocaleString()}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
                    color: "#f1f5f9",
                  }}
                  cursor={{ fill: 'rgba(34, 197, 94, 0.1)' }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
                <Bar 
                  dataKey="ingresos" 
                  fill="#22c55e" 
                  name="Ingresos" 
                  radius={[8, 8, 0, 0]}
                  stroke="#16a34a"
                  strokeWidth={1}
                />
                <Bar 
                  dataKey="gastos" 
                  fill="#ef4444" 
                  name="Gastos" 
                  radius={[8, 8, 0, 0]}
                  stroke="#dc2626"
                  strokeWidth={1}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p>No hay datos disponibles</p>
            </div>
          )}
        </div>

        {/* Gráfico de Pie - Saldos por Cuenta */}
        <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl p-6 shadow-xl hover:shadow-2xl hover:border-slate-600/50 transition-all duration-300">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
              <div className="w-1.5 h-7 bg-gradient-to-b from-blue-500 via-purple-500 to-pink-500 rounded-full shadow-lg shadow-blue-500/30"></div>
              <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                Saldos por Cuenta
              </span>
            </h2>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => {
                    const percentage = ((percent || 0) * 100).toFixed(0);
                    return percentage !== "0" ? `${name}: ${percentage}%` : "";
                  }}
                  outerRadius={110}
                  innerRadius={40}
                  fill="#8884d8"
                  dataKey="value"
                  stroke="#1e293b"
                  strokeWidth={2}
                >
                  {pieData.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={COLORS[index % COLORS.length]}
                      stroke={COLORS[index % COLORS.length]}
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "1px solid #334155",
                    borderRadius: "12px",
                    boxShadow: "0 10px 25px rgba(0,0,0,0.5)",
                    color: "#f1f5f9",
                  }}
                  formatter={(value: number) => formatCurrency(value)}
                />
                <Legend 
                  wrapperStyle={{ paddingTop: '20px' }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-64 text-slate-400">
              <svg className="w-16 h-16 mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p>No hay datos disponibles</p>
            </div>
          )}
        </div>
      </div>

      {/* Tabla de Saldos */}
      <div className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-300">
        <div className="p-6 border-b border-slate-700/50 bg-gradient-to-r from-slate-800/60 to-slate-900/60">
          <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-3">
            <div className="w-1.5 h-7 bg-gradient-to-b from-cyan-500 via-blue-500 to-indigo-500 rounded-full shadow-lg shadow-cyan-500/30"></div>
            <span className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
              Detalle de Cuentas
            </span>
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/70">
              <tr>
                <th className="text-left py-4 px-6 text-slate-300 font-semibold uppercase text-sm tracking-wider">Cuenta</th>
                <th className="text-left py-4 px-6 text-slate-300 font-semibold uppercase text-sm tracking-wider">Moneda</th>
                <th className="text-right py-4 px-6 text-slate-300 font-semibold uppercase text-sm tracking-wider">Saldo Actual</th>
              </tr>
            </thead>
            <tbody>
              {saldos.map((saldo, index) => (
                <tr 
                  key={saldo.id_cuenta} 
                  className={`border-b border-slate-700/30 hover:bg-slate-700/30 transition-all duration-200 ${index % 2 === 0 ? 'bg-slate-800/20' : 'bg-slate-800/10'}`}
                >
                  <td className="py-4 px-6 text-white font-medium">{saldo.nombre_cuenta}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-500/20 to-indigo-500/20 text-blue-400 text-sm font-semibold border border-blue-500/30 shadow-sm">
                      {saldo.codigo_moneda}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <span className="text-lg font-bold bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent">
                      {formatCurrency(Number(saldo.saldo_actual) || 0, saldo.codigo_moneda)}
                    </span>
                  </td>
                </tr>
              ))}
              {saldos.length === 0 && (
                <tr>
                  <td colSpan={3} className="py-16 text-center text-slate-400">
                    <div className="flex flex-col items-center">
                      <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      <p className="text-lg font-medium">No hay cuentas disponibles</p>
                      <p className="text-sm mt-1 text-slate-500">Agrega una cuenta para comenzar</p>
                    </div>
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

export default DashboardPage;
