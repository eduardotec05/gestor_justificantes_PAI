import React, { useState } from 'react';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';
import { 
    BarChart2, TrendingUp, CheckCircle, XCircle, Clock, 
    FileText, Calendar, Users, AlertCircle 
} from 'lucide-react';

export default function StatsView() {
    const [selectedCiclo, setSelectedCiclo] = useState('2026-A');
    const [selectedMes, setSelectedMes] = useState('Todos');
    
    // Mock Data for the Stats Dashboard
    const stats = {
        total: 1245,
        aprobados: 856,
        rechazados: 215,
        enEspera: 174,
        tiempoPromedio: '1.2 días',
        diasConflictivos: [
            { dia: 'Lunes', porcentaje: 35 },
            { dia: 'Martes', porcentaje: 10 },
            { dia: 'Miércoles', porcentaje: 15 },
            { dia: 'Jueves', porcentaje: 12 },
            { dia: 'Viernes', porcentaje: 28 },
        ],
        motivos: [
            { motivo: 'Enfermedad (Afección médica)', porcentaje: 68, color: 'bg-[var(--rose-700)]' },
            { motivo: 'Causas Académicas Oficiales', porcentaje: 32, color: 'bg-emerald-600' }
        ]
    };

    const getStatColor = (type) => {
        switch(type) {
            case 'aprobados': return 'text-emerald-600 bg-emerald-50 ring-emerald-100';
            case 'rechazados': return 'text-red-600 bg-red-50 ring-red-100';
            case 'enEspera': return 'text-amber-600 bg-amber-50 ring-amber-100';
            default: return 'text-blue-600 bg-blue-50 ring-blue-100';
        }
    };

    return (
        <div className='flex h-screen bg-[#F8FAFC] font-sans transition-colors duration-500 overflow-hidden'>
            <SidebarCoord />

            <div className='flex-1 flex flex-col relative z-10 w-full overflow-hidden'>
                <HeaderCoord />

                <div className='flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10'>
                    <div className='max-w-7xl mx-auto space-y-8'>

                        {/* Top Header */}
                        <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4'>
                            <div>
                                <h1 className='text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3'>
                                    Panel de Estadísticas
                                    <select 
                                        value={selectedCiclo}
                                        onChange={(e) => setSelectedCiclo(e.target.value)}
                                        className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-purple-100 text-purple-700 border border-purple-200 outline-none focus:ring-2 focus:ring-purple-500/20 cursor-pointer hover:bg-purple-200 transition-colors appearance-none pr-8 relative bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%208l5%205%205-5%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_0.5rem_center] bg-no-repeat"
                                    >
                                        <option value="2026-A">Ciclo 2026-A</option>
                                        <option value="2025-B">Ciclo 2025-B</option>
                                        <option value="2025-A">Ciclo 2025-A</option>
                                        <option value="2024-B">Ciclo 2024-B</option>
                                    </select>
                                </h1>
                                <p className='text-gray-500 mt-2 text-sm sm:text-base font-medium flex items-center'>
                                    <BarChart2 className='w-4 h-4 mr-2 text-[var(--rose-700)]' />
                                    Visualización de métricas y tendencias de justificaciones PAI.
                                </p>
                            </div>
                            <div className="relative inline-flex items-center">
                                <Calendar className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none z-10" />
                                <select 
                                    value={selectedMes}
                                    onChange={(e) => setSelectedMes(e.target.value)}
                                    className='pl-9 pr-10 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 font-semibold text-sm hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm outline-none cursor-pointer appearance-none focus:ring-2 focus:ring-[var(--rose-700)]/20 focus:border-[var(--rose-700)] relative'
                                    style={{backgroundImage: `url("data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%208l5%205%205-5%22%20fill%3D%22none%22%20stroke%3D%22%239ca3af%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', backgroundSize: '16px 16px'}}
                                >
                                    <option value="Todos">Todos los meses</option>
                                    <option value="Ene">Enero</option>
                                    <option value="Feb">Febrero</option>
                                    <option value="Mar">Marzo</option>
                                    <option value="Abr">Abril</option>
                                    <option value="May">Mayo</option>
                                    <option value="Jun">Junio</option>
                                </select>
                            </div>
                        </div>

                        {/* 4 Cards (KPIs) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                { title: 'Solicitudes Totales', value: stats.total, icon: FileText, type: 'total' },
                                { title: 'Tasa de Aprobación', value: '68%', icon: CheckCircle, type: 'aprobados', subtitle: `${stats.aprobados} resoluciones` },
                                { title: 'Rechazos Mantenidos', value: stats.rechazados, icon: XCircle, type: 'rechazados' },
                                { title: 'Trámites en Espera', value: stats.enEspera, icon: Clock, type: 'enEspera' }
                            ].map((kpi, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-3xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-gray-100 hover:border-gray-200 hover:-translate-y-1 transition-all group">
                                    <div className="flex justify-between items-start">
                                        <div className={`p-3 rounded-2xl ring-1 ${getStatColor(kpi.type)}`}>
                                            <kpi.icon className="w-6 h-6" />
                                        </div>
                                        <TrendingUp className={`w-5 h-5 ${idx === 2 ? 'text-red-400 rotate-180' : 'text-emerald-400'}`} />
                                    </div>
                                    <div className="mt-5">
                                        <p className="text-3xl font-extrabold text-gray-900 group-hover:text-[var(--rose-700)] transition-colors">
                                            {kpi.value}
                                        </p>
                                        <h3 className="text-xs font-bold text-gray-400 mt-1 uppercase tracking-widest">
                                            {kpi.title}
                                        </h3>
                                        {kpi.subtitle && <p className="text-xs text-emerald-600 font-bold mt-2 bg-emerald-50 inline-block px-2 py-0.5 rounded-lg">{kpi.subtitle}</p>}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Mid Section: Complex Charts (Built with Divs) */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            
                            {/* Panel Izquierdo: Motivos Frecuentes */}
                            <div className="bg-white p-8 rounded-3xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-gray-100">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 tracking-tight">Motivos Frecuentes</h3>
                                        <p className="text-sm text-gray-500 font-medium">Causas principales de justificación de inasistencia</p>
                                    </div>
                                    <div className="p-2.5 bg-rose-50 rounded-xl">
                                        <AlertCircle className="w-6 h-6 text-[var(--rose-700)]" />
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    {stats.motivos.map((motivo, i) => (
                                        <div key={i}>
                                            <div className="flex justify-between items-center mb-2.5">
                                                <span className="text-sm font-bold text-gray-700">{motivo.motivo}</span>
                                                <span className="text-sm font-extrabold text-gray-900 bg-gray-50 px-2 py-0.5 rounded-md">{motivo.porcentaje}%</span>
                                            </div>
                                            <div className="w-full bg-gray-100 rounded-full h-3.5 overflow-hidden">
                                                <div 
                                                    className={`h-full rounded-full ${motivo.color} animate-pulse shadow-sm`} 
                                                    style={{ width: `${motivo.porcentaje}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Panel Derecho: Insights Opcionales (Días Conflictivos) */}
                            <div className="bg-white p-8 rounded-3xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-gray-100 flex flex-col">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 tracking-tight">Días Críticos</h3>
                                        <p className="text-sm text-gray-500 font-medium">Distribución semanal de faltas justificadas</p>
                                    </div>
                                    <div className="p-2.5 bg-orange-50 rounded-xl">
                                        <Calendar className="w-6 h-6 text-orange-600" />
                                    </div>
                                </div>
                                <div className="flex-1 flex items-end justify-between gap-3 px-2 pt-10">
                                    {stats.diasConflictivos.map((dia, idx) => (
                                        <div key={idx} className="flex flex-col items-center w-full group relative">
                                            <div className="relative w-full flex justify-center h-48 items-end">
                                                <div 
                                                    className="w-12 sm:w-16 bg-gradient-to-t from-[var(--rose-700)] to-[var(--rose-400)] rounded-t-xl group-hover:scale-105 group-hover:brightness-110 transition-all shadow-[0_-4px_10px_rgba(205,87,0,0.3)] relative"
                                                    style={{ height: `${(dia.porcentaje / 40) * 100}%` }}
                                                >
                                                    <div className="absolute -top-10 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-800 text-white text-sm font-bold py-1.5 px-2.5 rounded-lg whitespace-nowrap shadow-xl z-20 pointer-events-none">
                                                        {dia.porcentaje}%
                                                        {/* Triangle below tooltip */}
                                                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-800"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest mt-5 bg-gray-50 px-3 py-1 rounded-lg">
                                                {dia.dia.substring(0, 3)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row - Banner Insight */}
                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-2xl">
                            <div className="absolute opacity-10 right-0 -top-24 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                            <div className="relative z-10 max-w-2xl">
                                <h2 className="text-2xl font-extrabold mb-3 tracking-tight">Desempeño de Coordinación</h2>
                                <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed">
                                    El equipo de coordinación mantiene un tiempo promedio de resolución récord de <strong className="text-white bg-white/20 px-2 py-0.5 rounded-md shadow-sm">1.2 días hábiles</strong>. El 85% de las solicitudes se procesan dentro de las primeras 24 horas después de la recepción del documento.
                                </p>
                            </div>
                            <div className="relative z-10 mt-6 md:mt-0 flex shrink-0 items-center justify-center w-24 h-24 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 shadow-xl transform rotate-3">
                                <TrendingUp className="w-10 h-10 text-emerald-400" />
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
