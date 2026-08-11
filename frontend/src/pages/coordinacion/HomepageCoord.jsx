import React, { useState, useEffect } from 'react';
import { CircleCheckBig, Calendar, User, ChevronRight, Search, X, Paperclip, ExternalLink } from 'lucide-react';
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
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [reviewComment, setReviewComment] = useState("");
    const [actionLoading, setActionLoading] = useState(false);

    const handleUpdateStatus = async (nuevoEstado) => {
        try {
            setActionLoading(true);
            const res = await api.patch(`/solicitudes/${selectedRequest.id}/estado`, {
                estado: nuevoEstado,
                comentario: reviewComment
            });
            
            // Actualizar el estado local
            setSolicitudes(prev => prev.map(s => s.id === selectedRequest.id ? res.data : s));
            setSelectedRequest(null);
            setReviewComment("");
        } catch (error) {
            console.error("Error al actualizar el estado:", error);
            alert("Ocurrió un error al actualizar el estado de la solicitud.");
        } finally {
            setActionLoading(false);
        }
    };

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
        <>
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
                        <div className="bg-white rounded-3xl shadow-xl border border-white/40 p-10 md:p-16 flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden animate-fade-in-up">

                            <div className="absolute top-0 left-0 w-full h-2 bg-[var(--rose-700)]"></div>

                            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-center" style={{ color: 'var(--rose-900)' }}>
                                {getGreeting()} {greetingEmoji()}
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
                                if (solicitudes.length === 0) {
                                    return (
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
                                    );
                                }
                                return (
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
                                                        <button 
                                                            onClick={() => setSelectedRequest(sol)}
                                                            className="mt-2 text-sm font-bold text-[var(--rose-700)] flex items-center hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                                                        >
                                                            Revisar <ChevronRight size={16} className="ml-0.5" />
                                                        </button>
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
        </div>
            
            {/* Modal de Revisión */}
            {selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Revisar Solicitud</h3>
                                <p className="text-sm text-gray-500 font-mono mt-1">Folio: {selectedRequest.folio}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    setSelectedRequest(null);
                                    setReviewComment("");
                                }} 
                                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto flex-1 space-y-6">
                            <div>
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Estudiante</h4>
                                <p className="font-medium text-gray-800">{selectedRequest.nombre_estudiante}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Motivo</h4>
                                <p className="font-medium text-gray-800">{selectedRequest.motivo}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Descripción</h4>
                                <p className="text-gray-600 bg-gray-50 p-4 rounded-xl border border-gray-100 whitespace-pre-wrap">{selectedRequest.descripcion || 'Sin descripción detallada.'}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Fecha Inicio</h4>
                                    <p className="font-medium text-gray-800">{new Date(selectedRequest.fecha_inicio).toLocaleDateString()}</p>
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Fecha Fin</h4>
                                    <p className="font-medium text-gray-800">{new Date(selectedRequest.fecha_fin).toLocaleDateString()}</p>
                                </div>
                            </div>
                            
                            {selectedRequest.evidencias && selectedRequest.evidencias.length > 0 && (
                                <div className="pt-2">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Evidencia Adjunta</h4>
                                    <div className="flex flex-col gap-2">
                                        {selectedRequest.evidencias.map((ev, idx) => (
                                            <a 
                                                key={idx} 
                                                href={`http://127.0.0.1:8000${ev.ruta_imagen}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-[var(--rose-50)] hover:border-[var(--rose-200)] transition-colors group w-full sm:w-max"
                                            >
                                                <div className="bg-white p-2 rounded-lg shadow-sm mr-3 text-[var(--rose-600)]">
                                                    <Paperclip size={18} />
                                                </div>
                                                <div className="flex-1 mr-4">
                                                    <p className="text-sm font-bold text-gray-800 line-clamp-1">{ev.nombre_original}</p>
                                                    <p className="text-xs text-gray-500 uppercase tracking-wider">{ev.tipo_archivo.split('/')[1] || 'Archivo'}</p>
                                                </div>
                                                <ExternalLink size={16} className="text-gray-400 group-hover:text-[var(--rose-600)] transition-colors" />
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}
            
                            <div className="pt-4 border-t border-gray-100">
                                <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Resolución del Coordinador</h4>
                                <textarea 
                                    className="w-full p-4 rounded-xl border border-gray-200 focus:outline-none focus:border-[var(--rose-400)] focus:ring-2 focus:ring-[var(--rose-100)] transition-all bg-gray-50 focus:bg-white resize-none"
                                    rows="3"
                                    placeholder="Agrega un comentario (requerido para rechazos o pedir cambios)..."
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                ></textarea>
                            </div>
                        </div>
                        
                        <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex flex-wrap gap-3 justify-end">
                            <button 
                                disabled={actionLoading}
                                onClick={() => handleUpdateStatus('rechazado')}
                                className="px-5 py-2.5 bg-red-50 text-red-700 font-bold rounded-xl hover:bg-red-100 border border-red-200 transition-colors disabled:opacity-50"
                            >
                                Rechazar
                            </button>
                            <button 
                                disabled={actionLoading}
                                onClick={() => handleUpdateStatus('requiere_cambios')}
                                className="px-5 py-2.5 bg-blue-50 text-blue-700 font-bold rounded-xl hover:bg-blue-100 border border-blue-200 transition-colors disabled:opacity-50"
                            >
                                Pedir Cambios
                            </button>
                            <button 
                                disabled={actionLoading}
                                onClick={() => handleUpdateStatus('aprobado')}
                                className="px-5 py-2.5 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-sm transition-colors disabled:opacity-50"
                            >
                                {actionLoading ? 'Procesando...' : 'Aprobar Solicitud'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}