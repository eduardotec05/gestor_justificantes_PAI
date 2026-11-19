import React, { useState, useEffect, useMemo } from 'react';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';
import { 
    BarChart2, TrendingUp, CheckCircle, XCircle, Clock, 
    FileText, Calendar, AlertCircle 
} from 'lucide-react';
import api from '../../api/axios';

const MOTIVO_LABELS = {
    enfermedad: 'Enfermedad',
    comision_academica: 'Comisión académica',
    fuerza_mayor: 'Fuerza mayor',
    causas_academicas: 'Causas académicas',
    asuntos_personales: 'Asuntos personales',
    participacion_eventos: 'Participación en eventos',
    otro: 'Otro',
};

const ALL_MONTHS = [
    { value: '0', label: 'Enero', ciclo: 'A' },
    { value: '1', label: 'Febrero', ciclo: 'A' },
    { value: '2', label: 'Marzo', ciclo: 'A' },
    { value: '3', label: 'Abril', ciclo: 'A' },
    { value: '4', label: 'Mayo', ciclo: 'A' },
    { value: '5', label: 'Junio', ciclo: 'A' },
    { value: '6', label: 'Julio', ciclo: 'B' },
    { value: '7', label: 'Agosto', ciclo: 'B' },
    { value: '8', label: 'Septiembre', ciclo: 'B' },
    { value: '9', label: 'Octubre', ciclo: 'B' },
    { value: '10', label: 'Noviembre', ciclo: 'B' },
    { value: '11', label: 'Diciembre', ciclo: 'B' },
];

const getCurrentCiclo = () => {
    const now = new Date();
    return `${now.getFullYear()}-${now.getMonth() < 6 ? 'A' : 'B'}`;
};

const getSolicitudDate = (sol) => {
    const raw = sol.fecha_inicio || sol.historial_estados?.[0]?.fecha;
    const d = raw ? new Date(raw) : null;
    return d && !Number.isNaN(d.getTime()) ? d : null;
};

const getSolicitudCiclo = (sol) => {
    const d = getSolicitudDate(sol);
    if (!d) return null;
    return `${d.getFullYear()}-${d.getMonth() < 6 ? 'A' : 'B'}`;
};

const formatMotivoLabel = (raw) => {
    if (!raw) return 'Otro';
    const key = raw.toLowerCase();
    if (MOTIVO_LABELS[key]) return MOTIVO_LABELS[key];
    const clean = raw.replace(/_/g, ' ');
    return clean.charAt(0).toUpperCase() + clean.slice(1);
};

export default function StatsView() {
    const [selectedCiclo, setSelectedCiclo] = useState(getCurrentCiclo);
    const [selectedMes, setSelectedMes] = useState('Todos');
    const [allSolicitudes, setAllSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSolicitudes = async () => {
            try {
                const response = await api.get('/solicitudes/');
                setAllSolicitudes(response.data || []);
            } catch (error) {
                console.error("Error al obtener estadísticas:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchSolicitudes();
    }, []);

    const availableCiclos = useMemo(() => {
        const set = new Set([getCurrentCiclo(), '2026-A', '2025-B', '2025-A', '2024-B']);
        allSolicitudes.forEach((s) => {
            const c = getSolicitudCiclo(s);
            if (c) set.add(c);
        });
        return Array.from(set).sort((a, b) => b.localeCompare(a));
    }, [allSolicitudes]);

    const availableMonths = useMemo(() => {
        if (selectedCiclo === 'Todos') return ALL_MONTHS;
        const period = selectedCiclo.endsWith('-A') ? 'A' : 'B';
        return ALL_MONTHS.filter((m) => m.ciclo === period);
    }, [selectedCiclo]);

    const handleCicloChange = (newCiclo) => {
        setSelectedCiclo(newCiclo);
        setSelectedMes('Todos');
    };

    const stats = useMemo(() => {
        const filtered = allSolicitudes.filter((s) => {
            const d = getSolicitudDate(s);
            if (!d) return selectedCiclo === 'Todos' && selectedMes === 'Todos';

            if (selectedCiclo !== 'Todos' && getSolicitudCiclo(s) !== selectedCiclo) {
                return false;
            }
            if (selectedMes !== 'Todos' && String(d.getMonth()) !== selectedMes) {
                return false;
            }
            return true;
        });

        const total = filtered.length;
        const aprobados = filtered.filter((s) => s.estado === 'aprobado').length;
        const rechazados = filtered.filter((s) => s.estado === 'rechazado').length;
        const enEspera = filtered.filter((s) => s.estado === 'pendiente' || s.estado === 'requiere_cambios').length;

        const motivoCounts = {};
        filtered.forEach((s) => {
            const m = s.motivo || 'otro';
            motivoCounts[m] = (motivoCounts[m] || 0) + 1;
        });
        const motivos = Object.keys(motivoCounts)
            .map((key) => {
                const exactPct = total > 0 ? (motivoCounts[key] / total) * 100 : 0;
                return {
                    motivo: formatMotivoLabel(key),
                    count: motivoCounts[key],
                    exactPorcentaje: exactPct,
                    porcentaje: Math.round(exactPct),
                };
            })
            .sort((a, b) => b.count - a.count);

        const diasCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        let totalDiasValidos = 0;
        filtered.forEach((s) => {
            const date = getSolicitudDate(s);
            if (!date) return;
            const day = date.getDay();
            if (day >= 1 && day <= 5) {
                diasCounts[day]++;
                totalDiasValidos++;
            }
        });

        const diasNombres = { 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes' };
        const diasConflictivos = Object.keys(diasCounts).map((day) => ({
            dia: diasNombres[day],
            porcentaje: totalDiasValidos > 0 ? Math.round((diasCounts[day] / totalDiasValidos) * 100) : 0,
        }));

        let totalHoras = 0;
        let processedCount = 0;
        filtered.forEach((s) => {
            if ((s.estado === 'aprobado' || s.estado === 'rechazado') && s.historial_estados && s.historial_estados.length >= 2) {
                const creacion = new Date(s.historial_estados[0].fecha);
                const resolucion = new Date(s.historial_estados[s.historial_estados.length - 1].fecha);
                const diffMs = resolucion - creacion;
                if (diffMs > 0) {
                    totalHoras += diffMs / (1000 * 60 * 60);
                    processedCount++;
                }
            }
        });

        let tiempoPromedio = 'N/A';
        if (processedCount > 0) {
            const avgHoras = totalHoras / processedCount;
            tiempoPromedio = avgHoras < 24
                ? `${Math.round(avgHoras)} horas`
                : `${(avgHoras / 24).toFixed(1)} días`;
        }

        return {
            total,
            aprobados,
            rechazados,
            enEspera,
            tiempoPromedio,
            diasConflictivos,
            motivos,
        };
    }, [allSolicitudes, selectedCiclo, selectedMes]);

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

                <div className='flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10 pb-24 md:pb-8'>
                    <div className='max-w-7xl mx-auto space-y-8'>

                        {/* Top Header */}
                        <div className='flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fade-in-up'>
                            <div>
                                <h1 className='text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3'>
                                    Panel de estadísticas
                                    <select 
                                        value={selectedCiclo}
                                        onChange={(e) => handleCicloChange(e.target.value)}
                                        className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold bg-purple-100 text-purple-700 border border-purple-200 outline-none focus:ring-2 focus:ring-purple-500/20 cursor-pointer hover:bg-purple-200 transition-colors appearance-none pr-8 relative bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20width%3D%2220%22%20height%3D%2220%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M5%208l5%205%205-5%22%20fill%3D%22none%22%20stroke%3D%22%237e22ce%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%3C%2Fsvg%3E')] bg-[length:20px_20px] bg-[right_0.5rem_center] bg-no-repeat"
                                    >
                                        <option value="Todos">Todos los ciclos</option>
                                        {availableCiclos.map((ciclo) => (
                                            <option key={ciclo} value={ciclo}>Ciclo {ciclo}</option>
                                        ))}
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
                                    {availableMonths.map((mes) => (
                                        <option key={mes.value} value={mes.value}>{mes.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* 4 Cards (KPIs) */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            {[
                                { title: 'Solicitudes Totales', value: stats.total, icon: FileText, type: 'total' },
                                { title: 'Tasa de Aprobación', value: stats.total > 0 ? `${Math.round((stats.aprobados/stats.total)*100)}%` : '0%', icon: CheckCircle, type: 'aprobados', subtitle: `${stats.aprobados} resoluciones` },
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
                            <div className="bg-white p-8 rounded-3xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-gray-100 flex flex-col h-full">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 tracking-tight">Motivos frecuentes</h3>
                                        <p className="text-sm text-gray-500 font-medium">Causas principales</p>
                                    </div>
                                    <div className="p-2.5 bg-rose-50 rounded-xl">
                                        <AlertCircle className="w-6 h-6 text-[var(--rose-700)]" />
                                    </div>
                                </div>
                                <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6">
                                    {/* Donut Chart SVG */}
                                    <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex-shrink-0">
                                        {(() => {
                                            let cumulativePercent = 0;
                                            const colors = ['var(--rose-700)', '#10b981', '#3b82f6', '#f59e0b'];
                                            const gap = stats.motivos.length > 1 ? 1.2 : 0;

                                            return (
                                                <svg viewBox="0 0 42 42" className="w-full h-full transform -rotate-90 drop-shadow-sm">
                                                    <circle
                                                        cx="21"
                                                        cy="21"
                                                        r="15.915"
                                                        fill="none"
                                                        stroke="#f1f5f9"
                                                        strokeWidth="4.5"
                                                    />
                                                    {stats.motivos.map((motivo, index) => {
                                                        const dashOffset = -cumulativePercent;
                                                        cumulativePercent += motivo.exactPorcentaje;
                                                        const L = Math.max(0.5, motivo.exactPorcentaje - gap);
                                                        const dashArray = `${L} ${100 - L}`;

                                                        return (
                                                            <circle
                                                                key={index}
                                                                stroke={colors[index % colors.length]}
                                                                strokeWidth="4.5"
                                                                strokeDasharray={dashArray}
                                                                strokeDashoffset={dashOffset}
                                                                strokeLinecap="butt"
                                                                fill="none"
                                                                cx="21"
                                                                cy="21"
                                                                r="15.915"
                                                                className="transition-all duration-700 ease-out hover:opacity-80"
                                                            />
                                                        );
                                                    })}
                                                </svg>
                                            );
                                        })()}
                                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                            <span className="text-2xl font-extrabold text-gray-900 inline-block">
                                                {stats.total}
                                            </span>
                                            <span className="text-[10px] font-bold text-gray-400 mt-0.5 uppercase tracking-widest">
                                                Registros
                                            </span>
                                        </div>
                                    </div>

                                    {/* Legend Details */}
                                    <div className="flex flex-col gap-3 w-full lg:w-auto flex-1 justify-center">
                                        {stats.motivos.length === 0 ? (
                                            <p className="text-sm text-gray-400 font-medium text-center py-6">
                                                Sin solicitudes en este periodo.
                                            </p>
                                        ) : stats.motivos.map((motivo, index) => {
                                            const bgColors = ['bg-[var(--rose-700)]', 'bg-emerald-500', 'bg-blue-500', 'bg-amber-500'];
                                            const textColors = ['text-[var(--rose-700)]', 'text-emerald-600', 'text-blue-600', 'text-amber-600'];
                                            return (
                                                <div key={index} className="flex items-center gap-3 bg-gray-50/70 p-3.5 rounded-2xl hover:bg-white hover:shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] transition-all border border-transparent hover:border-gray-200">
                                                    <div className={`w-3.5 h-3.5 rounded-full ${bgColors[index % bgColors.length]} shadow-sm shrink-0`} />
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="text-sm font-bold text-gray-700 truncate">{motivo.motivo}</h4>
                                                    </div>
                                                    <div className="text-right flex flex-col items-end">
                                                        <span className={`text-base font-extrabold ${textColors[index % textColors.length]}`}>
                                                            {motivo.porcentaje}%
                                                        </span>
                                                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-0.5">
                                                            {motivo.count} {motivo.count === 1 ? 'doc' : 'docs'}
                                                        </span>
                                                    </div>
                                                </div>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Panel Derecho: Insights Opcionales (Días Conflictivos) */}
                            <div className="bg-white p-8 rounded-3xl shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] border border-gray-100 flex flex-col">
                                <div className="flex items-center justify-between mb-8">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 tracking-tight">Días críticos</h3>
                                        <p className="text-sm text-gray-500 font-medium">Distribución semanal de faltas justificadas</p>
                                    </div>
                                    <div className="p-2.5 bg-orange-50 rounded-xl">
                                        <Calendar className="w-6 h-6 text-orange-600" />
                                    </div>
                                </div>
                                <div className="flex-1 flex items-end justify-between gap-3 px-2 pt-10">
                                    {(() => {
                                        const maxDiaPct = Math.max(...stats.diasConflictivos.map((d) => d.porcentaje), 1);
                                        return stats.diasConflictivos.map((dia, idx) => (
                                            <div key={idx} className="flex flex-col items-center w-full group relative">
                                                <div className="relative w-full flex justify-center h-48 items-end">
                                                    <div 
                                                        className="w-12 sm:w-16 bg-gradient-to-t from-[var(--rose-700)] to-[var(--rose-400)] rounded-t-xl group-hover:scale-105 group-hover:brightness-110 transition-all shadow-[0_-4px_10px_rgba(205,87,0,0.3)] relative"
                                                        style={{ height: dia.porcentaje > 0 ? `${Math.max(6, (dia.porcentaje / maxDiaPct) * 100)}%` : '0%' }}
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
                                        ));
                                    })()}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Row - Banner Insight */}
                        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-10 text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-2xl">
                            <div className="absolute opacity-10 right-0 -top-24 w-64 h-64 bg-white rounded-full blur-3xl"></div>
                            <div className="relative z-10 max-w-2xl">
                                <h2 className="text-2xl font-extrabold mb-3 tracking-tight">Desempeño de Coordinación</h2>
                                <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed">
                                    El equipo de coordinación mantiene un tiempo promedio de resolución récord de <strong className="text-white bg-white/20 px-2 py-0.5 rounded-md shadow-sm">{stats.tiempoPromedio}</strong>. Excelente trabajo gestionando las solicitudes.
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
