import React, { useState, useEffect } from 'react';
import { CircleCheckBig, Calendar, User, ChevronRight, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';

const getGreeting = () => {
    const hora = new Date().getHours();
    if (hora < 12) return "Buenos días";
    if (hora < 18) return "Buenas tardes";
    return "Buenas noches";
}

const greetingEmoji = () => {
    const hora = new Date().getHours();
    if (hora < 12) return "☀️";
    if (hora < 18) return "🌤️";
    return "🌙";
}

const getStatusBadge = (estado) => {
    switch (estado) {
        case 'pendiente':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200">Pendiente</span>;
        case 'aprobado':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">Aprobado</span>;
        case 'rechazado':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">Rechazado</span>;
        case 'requiere_cambios':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">Req. Cambios</span>;
        default:
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">{estado}</span>;
    }
};

export default function HomepageCoord() {
    const { user } = useAuth();
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSolicitudes = async () => {
            try {
                const response = await api.get('/solicitudes/');
                setSolicitudes(response.data);
            } catch (error) {
                console.error("Error obteniendo solicitudes globales:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSolicitudes();
    }, []);
    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>

            {/* SIDEBAR */}
            <SidebarCoord />

            {/* MAIN CONTENT WRAPPER */}
            <div className="flex-1 flex flex-col relative z-10 w-full">

                {/* Decorative Background Blob behind the content */}
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-3xl opacity-10 mix-blend-multiply pointer-events-none" style={{ backgroundColor: 'var(--rose-900)' }}></div>

                {/* HEADER */}
                <HeaderCoord />

                {/* PAGE CONTENT */}
                <div className="flex-1 overflow-auto p-4 sm:p-8 z-10 space-y-6 pb-24 md:pb-8">
                    <div className="w-full max-w-5xl mx-auto space-y-6">
                        {/* Main Card inside Dashboard */}
                        <div className="bg-white rounded-3xl shadow-xl border border-white/40 p-10 md:p-16 flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden">

                            <div className="absolute top-0 left-0 w-full h-2 bg-[var(--rose-700)]"></div>

                            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-center" style={{ color: 'var(--rose-900)' }}>
                                {getGreeting()} {greetingEmoji()}
                            </h2>

                            <p className="text-gray-400 tracking-widest uppercase font-extrabold mb-12 text-center text-sm md:text-base">
                                {user ? `${user.nombre} ${user.apellidos || ''}`.trim() : ''}
                            </p>

                            {/* Renderizado Condicional: Loading, Vacio, o Lista */}
                            {loading ? (
                                <div className="mt-8 flex justify-center">
                                    <div className="w-10 h-10 border-4 border-[var(--rose-200)] border-t-[var(--rose-700)] rounded-full animate-spin"></div>
                                </div>
                            ) : solicitudes.length === 0 ? (
                                
                                <div className="w-full mt-8 bg-gradient-to-br from-gray-50 to-white rounded-3xl border border-dashed border-gray-300 p-12 flex flex-col items-center justify-center text-center group cursor-default transition-all duration-300 hover:border-[var(--rose-700)] hover:shadow-lg">
                                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-md mb-6 relative group-hover:scale-110 transition-transform duration-500">
                                        <div className="absolute inset-0 bg-[var(--rose-700)] opacity-5 rounded-full"></div>
                                        <CircleCheckBig size={44} className="text-[var(--rose-700)] z-10 relative" strokeWidth={1.8} />
                                    </div>
                                    <h3 className="font-extrabold text-2xl text-gray-800 mb-3 tracking-tight">¡Todo al día!</h3>
                                    <p className="text-base font-medium text-gray-500 max-w-md leading-relaxed">
                                        No hay solicitudes registradas en el sistema por el momento.
                                    </p>
                                </div>
                            ) : (
                                
                                <div className="w-full mt-4 space-y-4">
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
                                        <h3 className="text-xl font-bold text-gray-800">Solicitudes Generales</h3>
                                        <div className="relative w-full sm:w-64">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                            <input 
                                                type="text" 
                                                placeholder="Buscar folio o alumno..." 
                                                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[var(--rose-400)] focus:ring-2 focus:ring-[var(--rose-100)] transition-all bg-gray-50 focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 gap-3">
                                        {solicitudes.map((sol) => (
                                            <div key={sol.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between group cursor-pointer">
                                                <div className="flex-1 min-w-0 mb-3 md:mb-0">
                                                    <div className="flex items-center gap-3 mb-1">
                                                        <span className="text-xs font-mono text-gray-400 font-medium bg-gray-50 px-2 py-0.5 rounded">{sol.folio}</span>
                                                        {getStatusBadge(sol.estado)}
                                                    </div>
                                                    <h4 className="font-bold text-gray-800 text-base truncate">{sol.motivo}</h4>
                                                    <div className="flex items-center text-sm text-gray-500 mt-2 space-x-4">
                                                        <span className="flex items-center"><User size={14} className="mr-1.5 opacity-70" /> {sol.nombre_estudiante}</span>
                                                        <span className="flex items-center"><Calendar size={14} className="mr-1.5 opacity-70" /> {new Date(sol.fecha_inicio).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <div className="flex md:flex-col justify-between items-center md:items-end md:ml-4 border-t border-gray-50 md:border-t-0 pt-3 md:pt-0">
                                                    <span className="text-xs font-medium text-gray-400">Hace {Math.floor((new Date() - new Date(sol.historial_estados[0]?.fecha || Date.now())) / (1000 * 60 * 60 * 24))} días</span>
                                                    <button className="mt-2 text-sm font-bold text-[var(--rose-700)] flex items-center hover:underline opacity-0 group-hover:opacity-100 transition-opacity">
                                                        Revisar <ChevronRight size={16} className="ml-0.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}