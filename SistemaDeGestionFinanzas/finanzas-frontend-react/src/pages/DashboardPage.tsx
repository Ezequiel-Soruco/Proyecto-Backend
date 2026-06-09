import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, Activity, Download, PieChart } from 'lucide-react';
import api from '../api/axios';
import { generarPDFDashboard } from '../utils/pdfUtils';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend,
    ResponsiveContainer, Cell, PieChart as RechartsPie, Pie
} from 'recharts';
import Sidebar from '../components/Sidebar';

export default function DashboardPage() {
    const { usuario } = useAuth();
    const [reportData, setReportData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchDashboardData = async () => {
        setLoading(true);
        setError('');
        try {
            const res = await api.get('/reportes/balance');
            setReportData(res.data);
        } catch (err) {
            console.error('Error cargando dashboard:', err);
            setError('No se pudo conectar con el servidor.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const handleDownloadPDF = () => {
        generarPDFDashboard(reportData, usuario || 'Usuario');
    };

    if (loading) {
        return <div className="min-h-screen flex items-center justify-center text-slate-500">Cargando métricas...</div>;
    }

    if (error) {
        return (
            <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
                <Sidebar />
                <main className="flex-1 p-10 flex items-center justify-center">
                    <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center max-w-md">
                        <p className="font-bold text-lg mb-2">Error al cargar el dashboard</p>
                        <p className="text-sm">{error}</p>
                        <button onClick={fetchDashboardData} className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm">Reintentar</button>
                    </div>
                </main>
            </div>
        );
    }

    const chartData = reportData?.resumenMensual?.map((item: any) => ({
        mes: item.mes,
        Ingresos: Number(item.total_ingresos) || 0,
        Gastos: Number(item.total_gastos) || 0,
    })) || [];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
            <Sidebar />
            <main className="flex-1 p-6 lg:p-10 overflow-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900" style={{ textShadow: 'none' }}>Resumen Financiero</h2>
                        <p className="text-slate-500 mt-1">Monitoreá tus ingresos, gastos y liquidez en tiempo real.</p>
                    </div>
                    <button
                        onClick={handleDownloadPDF}
                        disabled={!reportData}
                        className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-lg hover:bg-slate-800 shadow-sm transition-colors text-sm font-medium disabled:opacity-50"
                    >
                        <Download className="w-4 h-4" /> Generar PDF
                    </button>
                </div>

                {/* Tarjetas métricas */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Saldo */}
                    <div className="p-6 rounded-2xl shadow-lg text-white flex items-start justify-between" style={{ background: 'linear-gradient(135deg, #0d9488 0%, #0891b2 100%)' }}>
                        <div>
                            <p className="text-sm font-medium text-teal-100 mb-1">Liquidez Total Bancaria</p>
                            <h3 className="text-3xl font-bold">
                                Bs. {reportData?.saldos?.reduce((acc: number, cur: any) => acc + Number(cur.saldo_actual), 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                            </h3>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl"><LayoutDashboard className="text-white" /></div>
                    </div>
                    {/* Ingresos */}
                    <div className="p-6 rounded-2xl shadow-lg text-white flex items-start justify-between" style={{ background: 'linear-gradient(135deg, #059669 0%, #10b981 100%)' }}>
                        <div>
                            <p className="text-sm font-medium text-emerald-100 mb-1">Total Ingresos</p>
                            <h3 className="text-3xl font-bold">
                                Bs. {chartData.reduce((acc: number, cur: any) => acc + cur.Ingresos, 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                            </h3>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl"><Activity className="text-white" /></div>
                    </div>
                    {/* Gastos */}
                    <div className="p-6 rounded-2xl shadow-lg text-white flex items-start justify-between" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #e11d48 100%)' }}>
                        <div>
                            <p className="text-sm font-medium text-red-100 mb-1">Total Gastos</p>
                            <h3 className="text-3xl font-bold">
                                Bs. {chartData.reduce((acc: number, cur: any) => acc + cur.Gastos, 0).toLocaleString('es-BO', { minimumFractionDigits: 2 })}
                            </h3>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl"><PieChart className="text-white" /></div>
                    </div>
                </div>

                {/* Gráficos */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 xl:col-span-2">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-brand-500" /> Comparativa: Ingresos vs Gastos por Mes
                        </h3>
                        <div className="h-80 w-full">
                            {chartData.length === 0 ? (
                                <div className="h-full flex items-center justify-center text-slate-400 text-sm">
                                    <p>No hay transacciones registradas aún para mostrar el gráfico.</p>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
                                        <RechartsTooltip
                                            cursor={{ fill: '#f1f5f9' }}
                                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                        />
                                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                                        <Bar dataKey="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                                        <Bar dataKey="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={40} />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                            <PieChart className="w-5 h-5 text-brand-500" /> Desglose de Gastos
                        </h3>
                        <div className="flex flex-col gap-4">
                            {reportData?.resumenCategorias?.filter((c: any) => c.tipo_categoria === 'gasto').slice(0, 5).map((c: any) => (
                                <div key={c.nombre_categoria} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="w-2 h-2 rounded-full bg-red-400"></div>
                                        <span className="text-sm font-medium text-slate-600">{c.nombre_categoria}</span>
                                    </div>
                                    <span className="text-sm font-bold text-slate-800">Bs. {Number(c.monto_total).toLocaleString('es-BO', { minimumFractionDigits: 2 })}</span>
                                </div>
                            ))}
                            {(!reportData?.resumenCategorias || reportData.resumenCategorias.filter((c: any) => c.tipo_categoria === 'gasto').length === 0) && (
                                <p className="text-slate-400 text-sm text-center py-10">No hay datos de gastos</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Gráfico circular: saldo por cuenta bancaria */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8">
                    <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                        <PieChart className="w-5 h-5 text-brand-500" /> Saldo por Cuenta Bancaria
                    </h3>
                    {reportData?.saldos && reportData.saldos.length > 0 ? (() => {
                        const colors = ['#0d9488', '#0891b2', '#7c3aed', '#059669', '#dc2626', '#d97706'];
                        const pieData = reportData.saldos.map((s: any, i: number) => ({
                            name: s.nombre_cuenta || s.nombre || `Cuenta #${s.id_cuenta}`,
                            value: Math.max(Number(s.saldo_actual), 0),
                            fill: colors[i % colors.length],
                        }));
                        const totalSaldo = pieData.reduce((acc: number, d: any) => acc + d.value, 0);
                        return (
                            <div className="flex flex-col md:flex-row items-center gap-6">
                                <div className="h-72 w-full md:w-1/2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <RechartsPie>
                                            <Pie
                                                data={pieData}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={60}
                                                outerRadius={110}
                                                paddingAngle={3}
                                                dataKey="value"
                                                label={({ percent }: { percent?: number }) =>
                                                    (percent ?? 0) > 0.04 ? `${((percent ?? 0) * 100).toFixed(0)}%` : ''
                                                }
                                                labelLine={false}
                                            >
                                                {pieData.map((entry: any, index: number) => (
                                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                                ))}
                                            </Pie>
                                            <RechartsTooltip
                                                formatter={(value: any) => [`Bs. ${Number(value).toLocaleString('es-BO', { minimumFractionDigits: 2 })}`, 'Saldo']}
                                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                            />
                                        </RechartsPie>
                                    </ResponsiveContainer>
                                </div>
                                {/* Leyenda manual con montos */}
                                <div className="flex flex-col gap-3 w-full md:w-1/2">
                                    {pieData.map((d: any, i: number) => (
                                        <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                                            <div className="flex items-center gap-2">
                                                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: d.fill }} />
                                                <span className="text-sm font-medium text-slate-700 truncate max-w-[150px]">{d.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-sm font-bold text-slate-800">Bs. {d.value.toLocaleString('es-BO', { minimumFractionDigits: 2 })}</p>
                                                <p className="text-xs text-slate-400">{totalSaldo > 0 ? ((d.value / totalSaldo) * 100).toFixed(1) : 0}%</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })() : (
                        <p className="text-slate-400 text-sm text-center py-10">No hay cuentas bancarias registradas</p>
                    )}
                </div>
            </main>
        </div>
    );
}
