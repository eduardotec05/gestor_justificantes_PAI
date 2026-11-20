import React, { useState, useEffect } from 'react';
import { PlusCircle, FileText, Calendar, Clock, ChevronRight, Download, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { resolveAssetUrl } from '../../api/axios';
import { formatDate } from '../../utils/dateFormatter';
import SidebarStudent from '../../components/SidebarStudent';
import HeaderStudent from '../../components/HeaderStudent';
import RequestDetailModal from '../../components/RequestDetailModal';

const getGreeting = () => {
    const hora = new Date().getHours();
    if (hora < 12) return "Buenos días";
    if (hora < 18) return "Buenas tardes";
    return "Buenas noches";
}

/* const greetingEmoji = () => {
    const hora = new Date().getHours();
    if (hora < 12) return "☀️";
    if (hora < 18) return "🌤️";
    return "🌙";
}*/

const getStatusBadge = (estado) => {
    switch (estado) {
        case 'pendiente':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200">Pendiente</span>;
        case 'aprobado':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200">Aprobado</span>;
        case 'rechazado':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">Rechazado</span>;
        case 'requiere_cambios':
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">Requiere cambios</span>;
        default:
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">{estado}</span>;
    }
};

export default function HomepageStudent() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [solicitudes, setSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalClosing, setIsModalClosing] = useState(false);

    const openModal = (sol) => {
        setSelectedRequest(sol);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalClosing(true);
        setTimeout(() => {
            setIsModalOpen(false);
            setSelectedRequest(null);
            setIsModalClosing(false);
        }, 200);
    };

    useEffect(() => {
        const fetchSolicitudes = async () => {
            try {
                const response = await api.get('/solicitudes/me');
                setSolicitudes(response.data);
            } catch (error) {
                console.error("Error obteniendo solicitudes:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSolicitudes();
    }, []);
    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>

            {/* SIDEBAR */}
            <SidebarStudent />

            {/* MAIN CONTENT WRAPPER */}
            <div className="flex-1 flex flex-col relative z-10 w-full">

                {/* Decorative Background Blob behind the content */}
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-3xl opacity-10 mix-blend-multiply pointer-events-none" style={{ backgroundColor: 'var(--rose-900)' }}></div>

                {/* HEADER */}
                <HeaderStudent />

                {/* PAGE CONTENT */}
                <div className="flex-1 overflow-auto p-4 sm:p-8 z-10 space-y-6 pb-24 md:pb-8">
                    <div className="w-full max-w-5xl mx-auto space-y-6">
                        {/* Main Card inside Dashboard */}
                        <div className="bg-white rounded-3xl shadow-xl border border-white/40 p-10 md:p-16 flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden animate-fade-in-up">

                            <div className="absolute top-0 left-0 w-full h-2 bg-[var(--rose-700)]"></div>

                            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-center" style={{ color: 'var(--rose-900)' }}>
                                {getGreeting()}
                            </h2>

                            <p className="text-gray-400 tracking-widest uppercase font-extrabold mb-12 text-center text-sm md:text-base">
                                {user ? `${user.nombre} ${user.apellidos || ''}`.trim() : ''}
                            </p>

                            {/* Contenido principal */}
                            {(() => {
                                if (loading) {
                                    return (
                                        <div className="mt-8 flex justify-center">
                                            <div className="w-10 h-10 border-4 border-[var(--rose-200)] border-t-[var(--rose-700)] rounded-full animate-spin"></div>
                                        </div>
                                    );
                                }

                                const currentMonth = new Date().getMonth();
                                const currentYear = new Date().getFullYear();
                                
                                const stats = solicitudes.reduce((acc, sol) => {
                                    const lastUpdateDate = new Date(sol.historial_estados[0]?.fecha || Date.now());
                                    const isCurrentMonth = lastUpdateDate.getMonth() === currentMonth && lastUpdateDate.getFullYear() === currentYear;
                            
                                    if (sol.estado === 'aprobado' && isCurrentMonth) {
                                        acc.aprobadosMes++;
                                    }
                                    if (sol.estado === 'pendiente' || sol.estado === 'requiere_cambios') {
                                        acc.pendientes++;
                                    }
                                    if (sol.estado === 'rechazado' && isCurrentMonth) {
                                        acc.rechazadosMes++;
                                    }
                                    return acc;
                                }, { aprobadosMes: 0, pendientes: 0, rechazadosMes: 0 });

                                if (solicitudes.length === 0) {
                                    return (
                                        <div onClick={() => navigate('/new-request')} className="w-full mt-8 bg-gradient-to-br from-gray-50 to-white rounded-3xl border border-dashed border-gray-300 p-12 flex flex-col items-center justify-center text-center group transition-all duration-300 hover:border-[var(--rose-700)] hover:shadow-lg cursor-pointer">
                                            <div className="w-24 h-24 bg-[var(--rose-50)] rounded-full flex items-center justify-center shadow-md mb-6 relative group-hover:scale-110 transition-transform duration-500">
                                                <div className="absolute inset-0 bg-[var(--rose-700)] opacity-5 rounded-full"></div>
                                                <PlusCircle size={44} className="text-[var(--rose-700)] z-10 relative" strokeWidth={1.8} />
                                            </div>
                                            <h3 className="font-extrabold text-2xl text-gray-800 mb-3 tracking-tight">¡Bienvenido!</h3>
                                            <p className="text-base font-medium text-gray-500 max-w-md leading-relaxed">
                                                Aún no has creado ninguna solicitud de justificante. Da clic aquí o en el menú lateral para iniciar una nueva solicitud.
                                            </p>
                                        </div>
                                    );
                                }
                                return (
                                    <div className="w-full mt-4 space-y-8">
                                        {/* Dashboard Stats */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full animate-fade-in-up" style={{ animationDelay: '0.1s', animationFillMode: 'both' }}>
                                            {/* Stat 1: Aprobados Mes */}
                                            <div className="bg-gradient-to-br from-green-50 to-white rounded-2xl p-6 border border-green-100 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700"></div>
                                                <div className="relative z-10 flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-green-100/80 rounded-2xl flex items-center justify-center shadow-sm">
                                                        <CheckCircle size={28} className="text-green-600" strokeWidth={2} />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs uppercase tracking-wider text-green-700 font-bold mb-1">Aprobados del mes</p>
                                                        <p className="text-3xl font-black text-gray-800">{stats.aprobadosMes}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {/* Stat 2: En Proceso */}
                                            <div className="bg-gradient-to-br from-amber-50 to-white rounded-2xl p-6 border border-amber-100 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-100 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700"></div>
                                                <div className="relative z-10 flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-amber-100/80 rounded-2xl flex items-center justify-center shadow-sm">
                                                        <Clock size={28} className="text-amber-600" strokeWidth={2} />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs uppercase tracking-wider text-amber-700 font-bold mb-1">En proceso</p>
                                                        <p className="text-3xl font-black text-gray-800">{stats.pendientes}</p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Stat 3: Total Solicitudes */}
                                            <div className="bg-gradient-to-br from-[var(--rose-50)] to-white rounded-2xl p-6 border border-[var(--rose-100)] shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group">
                                                <div className="absolute -right-4 -top-4 w-24 h-24 bg-[var(--rose-100)] rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700"></div>
                                                <div className="relative z-10 flex items-center gap-5">
                                                    <div className="w-14 h-14 bg-[var(--rose-100)] rounded-2xl flex items-center justify-center shadow-sm">
                                                        <BarChart3 size={28} className="text-[var(--rose-700)]" strokeWidth={2} />
                                                    </div>
                                                    <div>
                                                        <p className="text-xs uppercase tracking-wider text-[var(--rose-800)] font-bold mb-1">Total histórico</p>
                                                        <p className="text-3xl font-black text-gray-800">{solicitudes.length}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex justify-between items-end mb-4 border-b border-gray-100 pb-4">
                                            <h3 className="text-xl font-bold text-gray-800">Tus solicitudes recientes</h3>
                                            <button onClick={() => navigate('/new-request')} className="text-sm font-bold text-[var(--rose-700)] hover:underline flex items-center gap-1">
                                                <PlusCircle size={16} /> Nueva solicitud
                                            </button>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {solicitudes.map((sol) => (
                                                <div
                                                    key={sol.id}
                                                    onClick={() => openModal(sol)}
                                                    className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 group cursor-pointer relative overflow-hidden"
                                                >
                                                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-100 group-hover:bg-[var(--rose-400)] transition-colors"></div>
                                                    <div className="flex justify-between items-start mb-3">
                                                        <div>
                                                            <span className="text-xs font-mono text-gray-400 mb-1 block">{sol.folio}</span>
                                                            <h4 className="font-bold text-gray-800 text-lg leading-tight line-clamp-1 capitalize">{sol.motivo.replace('_', ' ')}</h4>
                                                        </div>
                                                        {getStatusBadge(sol.estado)}
                                                    </div>
                                                    
                                                    <div className="space-y-2 mb-4">
                                                        <div className="flex items-center text-sm text-gray-500">
                                                            <Calendar size={14} className="mr-2 opacity-70" />
                                                            <span>{formatDate(sol.fecha_inicio)} - {formatDate(sol.fecha_fin)}</span>
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="pt-3 border-t border-gray-50 flex justify-between items-center flex-wrap gap-2">
                                                        <span className="text-xs font-medium text-gray-400">Hace {Math.floor((new Date() - new Date(sol.historial_estados[0]?.fecha || Date.now())) / (1000 * 60 * 60 * 24))} días</span>
                                                        
                                                        {sol.estado === 'aprobado' && sol.archivo_generado ? (
                                                            <a 
                                                                href={resolveAssetUrl(sol.archivo_generado.ruta_archivo)} 
                                                                target="_blank" 
                                                                rel="noopener noreferrer"
                                                                onClick={(e) => e.stopPropagation()}
                                                                className="flex items-center text-xs font-bold text-white bg-[var(--rose-700)] px-3 py-1.5 rounded-lg hover:bg-[var(--rose-800)] transition-colors shadow-sm"
                                                            >
                                                                <Download size={14} className="mr-1" /> Descargar PDF
                                                            </a>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    openModal(sol);
                                                                }}
                                                                className="flex items-center text-xs font-bold text-[var(--rose-700)] opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all transform sm:translate-x-2 sm:group-hover:translate-x-0 duration-300 hover:underline"
                                                            >
                                                                Ver detalles <ChevronRight size={14} className="ml-1" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>

            <RequestDetailModal
                isOpen={isModalOpen}
                isClosing={isModalClosing}
                request={selectedRequest}
                onClose={closeModal}
            />
        </div>
    );
}
