import React, { useState, useEffect } from 'react';
import SidebarAdmin from '../../components/SidebarAdmin';
import HeaderCoord from '../../components/HeaderCoord';
import { 
    Users, FileText, CheckCircle, GraduationCap, 
    ShieldAlert, UserPlus, ArrowRight, Award,
    TrendingUp, RefreshCw, Building2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminDashboard() {
    const navigate = useNavigate();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchStats = async () => {
        setLoading(true);
        try {
            const response = await api.get('/admin/stats');
            setStats(response.data);
        } catch (error) {
            console.error("Error al cargar estadísticas:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>
            <SidebarAdmin />

            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                <HeaderCoord />

                <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 pb-20">
                    <div className="max-w-7xl mx-auto space-y-6">

                        {/* Banner Superior Institucional */}
                        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-sm relative overflow-hidden animate-fade-in-up">
                            <div className="absolute top-0 left-0 w-full h-2" style={{ backgroundColor: 'var(--rose-700)' }}></div>
                            
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                                <div>
                                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 border border-orange-100 rounded-full text-xs font-bold text-[var(--rose-700)] mb-3">
                                        <ShieldAlert size={14} /> Control central de CUAltos
                                    </div>
                                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--rose-900)' }}>
                                        Panel de administración
                                    </h1>
                                    <p className="text-gray-500 text-xs sm:text-sm mt-1 max-w-xl">
                                        Supervisión general de solicitudes de inasistencia, autoridades de carrera y trazabilidad del sistema.
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2.5">
                                    <button
                                        onClick={() => navigate('/admin/coordinadores')}
                                        className="px-4 py-2.5 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer hover:opacity-90"
                                        style={{ backgroundColor: 'var(--rose-700)' }}
                                    >
                                        <GraduationCap size={16} /> Gestionar coordinadores
                                    </button>
                                    <button
                                        onClick={() => navigate('/admin/users')}
                                        className="px-4 py-2.5 bg-gray-50 border border-gray-200 text-gray-700 font-bold text-xs sm:text-sm rounded-xl hover:bg-gray-100 transition-colors flex items-center gap-2 cursor-pointer"
                                    >
                                        <Users size={16} /> Todos los usuarios
                                    </button>
                                    <button
                                        onClick={fetchStats}
                                        title="Actualizar datos"
                                        className="p-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl hover:text-[var(--rose-700)] transition-colors cursor-pointer"
                                    >
                                        <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Tarjetas de Métricas Institucionales */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {/* Total Usuarios */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Total de usuarios</p>
                                    <h3 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--rose-900)' }}>
                                        {loading ? "..." : (stats?.usuarios?.total || 0)}
                                    </h3>
                                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-gray-500">
                                        <span>{stats?.usuarios?.estudiantes || 0} alumnos</span>
                                        <span>•</span>
                                        <span className="font-semibold text-[var(--rose-700)]">{stats?.usuarios?.coordinadores || 0} coordinadores</span>
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl bg-orange-50 text-[var(--rose-700)]">
                                    <Users size={24} />
                                </div>
                            </div>

                            {/* Total Solicitudes */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Total de solicitudes</p>
                                    <h3 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--rose-900)' }}>
                                        {loading ? "..." : (stats?.solicitudes?.total || 0)}
                                    </h3>
                                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-amber-600 font-semibold">
                                        <span>{stats?.solicitudes?.pendientes || 0} pendientes de dictamen</span>
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
                                    <FileText size={24} />
                                </div>
                            </div>

                            {/* Tasa de Aprobación */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Tasa de aprobación</p>
                                    <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
                                        {loading ? "..." : `${stats?.solicitudes?.tasa_aprobacion || 0}%`}
                                    </h3>
                                    <div className="flex items-center gap-1 mt-1 text-[11px] text-emerald-600 font-semibold">
                                        <CheckCircle size={12} />
                                        <span>{stats?.solicitudes?.aprobadas || 0} aprobadas formalmente</span>
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                                    <TrendingUp size={24} />
                                </div>
                            </div>

                            {/* Estado de Cuentas */}
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Estado de cuentas</p>
                                    <h3 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--rose-900)' }}>
                                        {loading ? "..." : (stats?.usuarios?.activos || 0)}
                                    </h3>
                                    <div className="flex items-center gap-1.5 mt-1 text-[11px] text-gray-500">
                                        <span className="text-emerald-600 font-semibold">Activas</span>
                                        <span>•</span>
                                        <span className="text-red-500 font-semibold">{stats?.usuarios?.inactivos || 0} suspendidas</span>
                                    </div>
                                </div>
                                <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
                                    <Award size={24} />
                                </div>
                            </div>
                        </div>

                        {/* Apartado Rápido a Coordinación y Carreras */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Tabla de Actividad por Carrera */}
                            <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                                <div className="flex items-center justify-between mb-5">
                                    <div>
                                        <h2 className="text-lg font-extrabold text-gray-800">
                                            Actividad por programa educativo
                                        </h2>
                                        <p className="text-xs text-gray-400">Distribución de justificantes en las carreras de CUAltos</p>
                                    </div>
                                    <button
                                        onClick={() => navigate('/admin/coordinadores')}
                                        className="text-xs font-bold text-[var(--rose-700)] hover:underline flex items-center gap-1"
                                    >
                                        Ver coordinadores <ArrowRight size={13} />
                                    </button>
                                </div>

                                {loading ? (
                                    <div className="py-12 flex justify-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
                                    </div>
                                ) : (stats?.por_carrera || []).length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-8">No hay trámites registrados por el momento.</p>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left text-xs sm:text-sm">
                                            <thead>
                                                <tr className="border-b border-gray-100 text-gray-400 text-xs uppercase tracking-wider">
                                                    <th className="pb-3 font-semibold">Carrera o programa</th>
                                                    <th className="pb-3 font-semibold text-center">Total</th>
                                                    <th className="pb-3 font-semibold text-center text-emerald-600">Aprobadas</th>
                                                    <th className="pb-3 font-semibold text-center text-red-600">Rechazadas</th>
                                                    <th className="pb-3 font-semibold text-center text-amber-600">Pendientes</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-50">
                                                {stats.por_carrera.map((c, idx) => (
                                                    <tr key={idx} className="hover:bg-gray-50/60 transition-colors">
                                                        <td className="py-3 font-bold text-gray-800 flex items-center gap-2">
                                                            <GraduationCap size={15} className="text-[var(--rose-700)] shrink-0" />
                                                            <span className="truncate max-w-xs">{c.carrera}</span>
                                                        </td>
                                                        <td className="py-3 text-center font-extrabold text-gray-700">{c.total}</td>
                                                        <td className="py-3 text-center text-emerald-600 font-semibold">{c.aprobadas}</td>
                                                        <td className="py-3 text-center text-red-600 font-semibold">{c.rechazadas}</td>
                                                        <td className="py-3 text-center text-amber-600 font-semibold">{c.pendientes}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            {/* Columna Lateral: Causales y Módulo de Coordinadores */}
                            <div className="space-y-6">
                                {/* Banner de Acceso a Coordinadores */}
                                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="p-2.5 rounded-xl bg-orange-50 text-[var(--rose-700)]">
                                            <Building2 size={22} />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-extrabold text-gray-800">
                                                Gestión de coordinadores
                                            </h3>
                                            <p className="text-xs text-gray-400">14 programas educativos UdeG</p>
                                        </div>
                                    </div>
                                    <p className="text-xs text-gray-500 leading-relaxed mb-4">
                                        Asigna coordinadores de carrera, reasigna titulares y administra credenciales oficiales.
                                    </p>
                                    <button
                                        onClick={() => navigate('/admin/coordinadores')}
                                        className="w-full py-2.5 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm hover:opacity-90 cursor-pointer"
                                        style={{ backgroundColor: 'var(--rose-700)' }}
                                    >
                                        Abrir módulo de coordinadores <ArrowRight size={14} />
                                    </button>
                                </div>

                                {/* Causas Más Frecuentes */}
                                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                                    <h3 className="text-base font-extrabold text-gray-800 mb-3">
                                        Causas más frecuentes
                                    </h3>
                                    {loading ? (
                                        <div className="py-4 flex justify-center">
                                            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
                                        </div>
                                    ) : (stats?.por_motivo || []).length === 0 ? (
                                        <p className="text-xs text-gray-400">Sin datos registrados.</p>
                                    ) : (
                                        <div className="space-y-2.5">
                                            {stats.por_motivo.map((m, idx) => (
                                                <div key={idx} className="flex items-center justify-between text-xs">
                                                    <span className="text-gray-600 font-medium truncate max-w-[170px]">{m.motivo}</span>
                                                    <span className="font-extrabold px-2.5 py-0.5 bg-orange-50 text-[var(--rose-700)] rounded-full">
                                                        {m.total}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
