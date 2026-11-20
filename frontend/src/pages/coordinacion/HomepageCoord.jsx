import React, { useState, useEffect } from 'react';
import { CircleCheckBig, Calendar, User, ChevronRight, Search, X, Paperclip, ExternalLink, Hash, Clock, CheckCircle, XCircle, FileText, Download, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api, { resolveAssetUrl } from '../../api/axios';
import { formatDate } from '../../utils/dateFormatter';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';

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
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200">Req. Cambios</span>;
        default:
            return <span className="px-3 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 border border-gray-200">{estado}</span>;
    }
};

export default function HomepageCoord() {
    const { user } = useAuth();
    const [solicitudes, setSolicitudes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [reviewComment, setReviewComment] = useState("");
    const [actionLoading, setActionLoading] = useState(false);
    const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
    const [pendingActionType, setPendingActionType] = useState(null);
    const [isModalClosing, setIsModalClosing] = useState(false);
    const [isCommentClosing, setIsCommentClosing] = useState(false);

    const closeModal = () => {
        setIsModalClosing(true);
        setTimeout(() => {
            setSelectedRequest(null);
            setIsModalClosing(false);
            setReviewComment("");
        }, 200);
    };

    const closeCommentModal = () => {
        setIsCommentClosing(true);
        setTimeout(() => {
            setIsCommentModalOpen(false);
            setIsCommentClosing(false);
        }, 200);
    };

    const openCommentModal = (actionType) => {
        setPendingActionType(actionType);
        setIsCommentModalOpen(true);
    };

    const handleUpdateStatus = async (actionType) => {
        try {
            setActionLoading(true);
            let nuevoEstado = '';
            if (actionType === 'Aprobado') nuevoEstado = 'aprobado';
            else if (actionType === 'Rechazado') nuevoEstado = 'rechazado';
            else if (actionType === 'En Espera') nuevoEstado = 'requiere_cambios';
            else nuevoEstado = actionType;

            const res = await api.patch(`/solicitudes/${selectedRequest.id}/estado`, {
                estado: nuevoEstado,
                comentario: reviewComment
            });
            
            // Actualizar el estado local
            setSolicitudes(prev => prev.map(s => s.id === selectedRequest.id ? res.data : s));
            closeCommentModal();
            closeModal();
            setPendingActionType(null);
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
                const pendientes = response.data.filter(s => s.estado === 'pendiente');
                setSolicitudes(pendientes);
            } catch (error) {
                console.error("Error obteniendo solicitudes:", error);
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
                                const filteredSolicitudes = solicitudes.filter(sol =>
                                    (sol.nombre_estudiante || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (sol.folio || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (sol.motivo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    (sol.codigo_estudiante || '').toLowerCase().includes(searchTerm.toLowerCase())
                                );

                                return (
                                    <div className="w-full mt-4 space-y-4">
                                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
                                            <h3 className="text-xl font-bold text-gray-800">Nuevas solicitudes</h3>
                                            <div className="relative w-full sm:w-64">
                                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                                <input 
                                                    type="text" 
                                                    placeholder="Buscar folio o alumno..." 
                                                    value={searchTerm}
                                                    onChange={(e) => setSearchTerm(e.target.value)}
                                                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[var(--rose-400)] focus:ring-2 focus:ring-[var(--rose-100)] transition-all bg-gray-50 focus:bg-white"
                                                />
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 gap-3">
                                            {filteredSolicitudes.length === 0 ? (
                                                <div className="py-12 text-center text-gray-500 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 p-8">
                                                    <FileText className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                                                    <p className="text-base font-semibold text-gray-700">No se encontraron solicitudes</p>
                                                    <p className="text-xs text-gray-400 mt-1">Intenta con otro nombre, folio o código de alumno.</p>
                                                </div>
                                            ) : (
                                                filteredSolicitudes.map((sol) => (
                                                    <div key={sol.id} className="bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between group cursor-pointer" onClick={() => setSelectedRequest(sol)}>
                                                        <div className="flex-1 min-w-0 mb-3 md:mb-0">
                                                            <div className="flex items-center gap-3 mb-1">
                                                                <span className="text-xs font-mono text-gray-400 font-medium bg-gray-50 px-2 py-0.5 rounded">{sol.folio}</span>
                                                                {getStatusBadge(sol.estado)}
                                                            </div>
                                                            <h4 className="font-bold text-gray-800 text-base truncate capitalize">{sol.motivo.replace('_', ' ')}</h4>
                                                            <div className="flex items-center text-sm text-gray-500 mt-2 space-x-4">
                                                                <span className="flex items-center"><User size={14} className="mr-1.5 opacity-70" /> {sol.nombre_estudiante}</span>
                                                                <span className="flex items-center"><Calendar size={14} className="mr-1.5 opacity-70" /> {formatDate(sol.fecha_inicio)}</span>
                                                            </div>
                                                        </div>
                                                        <div className="flex md:flex-col justify-between items-center md:items-end md:ml-4 border-t border-gray-50 md:border-t-0 pt-3 md:pt-0">
                                                            <span className="text-xs font-medium text-gray-400">Hace {Math.floor((new Date() - new Date(sol.historial_estados[0]?.fecha || Date.now())) / (1000 * 60 * 60 * 24))} días</span>
                                                            <button 
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setSelectedRequest(sol);
                                                                }}
                                                                className="mt-2 text-sm font-bold text-[var(--rose-700)] flex items-center hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                Revisar <ChevronRight size={16} className="ml-0.5" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
            
            {/* Modal de Revisión (Combinado) */}
            {selectedRequest && (
                <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm ${isModalClosing ? 'animate-overlay-out' : 'animate-overlay'}`}>
                    {/* Modal Container */}
                    <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col ${isModalClosing ? 'animate-modal-out' : 'animate-modal-pop'}`}>
                        {/* Header del Modal */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
                            <div className="flex items-center gap-3">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                                        {selectedRequest.estado === 'pendiente' ? 'Revisar Solicitud' : `Justificante ${selectedRequest.folio}`}
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium mt-0.5">
                                        {selectedRequest.estado === 'pendiente' ? 'Información y archivo adjunto' : 'Historial de trámite'}
                                    </p>
                                </div>
                                {selectedRequest.estado !== 'pendiente' && getStatusBadge(selectedRequest.estado)}
                            </div>
                            <button
                                onClick={closeModal}
                                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200 hover:rotate-90"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body del Modal */}
                        <div className="p-6 space-y-6 flex-1 overflow-y-auto max-h-[70vh]">
                            {/* Comentarios de resolución si existen (y si no está pendiente) */}
                            {selectedRequest.estado !== 'pendiente' && selectedRequest.historial_estados && selectedRequest.historial_estados.length > 0 && selectedRequest.historial_estados[selectedRequest.historial_estados.length - 1].comentario && (
                                <div className={`p-4 rounded-xl border ${selectedRequest.estado === 'aprobado' ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                    <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1 ${selectedRequest.estado === 'aprobado' ? 'text-emerald-800' : 'text-red-800'}`}>
                                        <MessageSquare className="w-4 h-4" /> Comentarios de Resolución
                                    </h4>
                                    <p className={`text-sm ${selectedRequest.estado === 'aprobado' ? 'text-emerald-900' : 'text-red-900'}`}>
                                        {selectedRequest.historial_estados[selectedRequest.historial_estados.length - 1].comentario}
                                    </p>
                                </div>
                            )}

                            {/* Grid de Información */}
                            <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1"><User className="w-3.5 h-3.5" />Alumno</p>
                                    <p className="text-base font-bold text-gray-900">{selectedRequest.nombre_estudiante}</p>
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Hash className="w-3.5 h-3.5" />Código</p>
                                    <p className="text-base font-bold text-gray-900">{selectedRequest.codigo_estudiante || 'N/A'}</p>
                                </div>

                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Fecha inicio</p>
                                    <p className="text-base font-medium text-gray-900">{formatDate(selectedRequest.fecha_inicio)}</p>
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Fecha fin</p>
                                    <p className="text-base font-medium text-gray-900">{formatDate(selectedRequest.fecha_fin)}</p>
                                </div>

                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Motivo / Causa</p>
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-semibold bg-orange-100 text-orange-800 capitalize">
                                        {selectedRequest.motivo.replace('_', ' ')}
                                    </span>
                                </div>

                                <div className="col-span-2">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Descripción</p>
                                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-700 leading-relaxed min-h-[60px] whitespace-pre-wrap">
                                        {selectedRequest.descripcion || 'Sin descripción.'}
                                    </div>
                                </div>
                            </div>

                            {/* Documento Adjunto (Visualización/Descarga) */}
                            {selectedRequest.evidencias && selectedRequest.evidencias.length > 0 && (
                                <div className="pt-2">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Evidencia adjunta</h4>
                                    <div className="flex flex-col gap-2">
                                        {selectedRequest.evidencias.map((ev, idx) => (
                                            <a
                                                key={idx}
                                                href={resolveAssetUrl(ev.ruta_imagen)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center p-3 bg-gray-50 border border-gray-200 rounded-xl hover:bg-[var(--rose-50)] hover:border-[var(--rose-200)] transition-colors group w-full"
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
                            
                            {/* Documento Generado (PDF Justificante Oficial) */}
                            {selectedRequest.estado === 'aprobado' && selectedRequest.archivo_generado && (
                                <div className="pt-2 border-t border-gray-100">
                                    <h4 className="text-sm font-bold text-[var(--rose-700)] uppercase tracking-wider mb-2 flex items-center gap-2">
                                        <FileText className="w-4 h-4" /> Justificante Oficial Generado
                                    </h4>
                                    <a
                                        href={resolveAssetUrl(selectedRequest.archivo_generado.ruta_archivo)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center p-4 bg-[var(--rose-50)] border-2 border-[var(--rose-200)] rounded-xl hover:bg-[var(--rose-100)] transition-all group w-full shadow-sm"
                                    >
                                        <div className="bg-white p-3 rounded-xl shadow-sm mr-4 text-[var(--rose-700)] group-hover:scale-110 transition-transform">
                                            <Download size={24} strokeWidth={2.5} />
                                        </div>
                                        <div className="flex-1 mr-4">
                                            <p className="text-base font-extrabold text-[var(--rose-900)]">Descargar justificante PDF</p>
                                            <p className="text-xs text-[var(--rose-700)] font-medium mt-0.5">Generado el {formatDate(selectedRequest.archivo_generado.fecha_generado)}</p>
                                        </div>
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* Footer del Modal (Acciones del Coordinador) */}
                        <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                            {selectedRequest.estado === 'pendiente' ? (
                                <>
                                    <button
                                        onClick={() => openCommentModal('En Espera')}
                                        className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300 font-semibold text-sm shadow-sm hover:shadow transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 sm:gap-2"
                                    >
                                        <Clock className="w-4 h-4" />
                                        <span className="hidden sm:inline">En espera</span>
                                    </button>
                                    <button
                                        onClick={() => openCommentModal('Rechazado')}
                                        className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-semibold text-sm shadow-sm hover:shadow transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 sm:gap-2"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Rechazar
                                    </button>
                                    <button
                                        onClick={() => openCommentModal('Aprobado')}
                                        className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center gap-1.5 sm:gap-2"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        Aprobar
                                    </button>
                                </>
                            ) : (
                                <button
                                    onClick={closeModal}
                                    className="px-5 py-2.5 rounded-xl text-gray-700 font-semibold text-sm hover:bg-gray-200 shadow-sm transition-all duration-200 hover:scale-105 active:scale-95 border border-gray-300 bg-white"
                                >
                                    Cerrar ventana
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Secundario de Comentarios */}
            {isCommentModalOpen && (
                <div className={`fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm ${isCommentClosing ? 'animate-overlay-out' : 'animate-overlay'}`}>
                    <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col ${isCommentClosing ? 'animate-modal-out' : 'animate-modal-pop'}`}>
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
                            <h3 className={`text-lg font-bold tracking-tight flex items-center gap-2 ${pendingActionType === 'Aprobado' ? 'text-emerald-700' : pendingActionType === 'Rechazado' ? 'text-red-700' : 'text-amber-700'}`}>
                                {pendingActionType === 'Aprobado' && <CheckCircle className="w-5 h-5" />}
                                {pendingActionType === 'Rechazado' && <XCircle className="w-5 h-5" />}
                                {pendingActionType === 'En Espera' && <Clock className="w-5 h-5" />}
                                {pendingActionType === 'Aprobado' ? 'Confirmar Aprobación' : pendingActionType === 'Rechazado' ? 'Confirmar Rechazo' : 'Poner en Espera'}
                            </h3>
                            <button
                                onClick={closeCommentModal}
                                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all duration-200 hover:rotate-90"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="p-6">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Comentarios de resolución (Opcionales)
                            </label>
                            <textarea
                                className="w-full h-32 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[var(--rose-400)] focus:ring-2 focus:ring-[var(--rose-100)] transition-all resize-none text-sm outline-none"
                                placeholder={`Ej. ${pendingActionType === 'Rechazado' ? 'El documento no especifica fecha exacta...' : 'Todo se encuentra en orden...'}`}
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                            ></textarea>
                            <p className="mt-2 text-xs text-gray-500 font-medium">Este comentario se enviará al alumno adjunto a la resolución final.</p>
                        </div>

                        {/* Footer */}
                        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                            <button
                                onClick={closeCommentModal}
                                className="px-5 py-2.5 rounded-xl text-gray-500 font-semibold text-sm hover:bg-gray-200 hover:text-gray-800 transition-all duration-200 active:scale-95"
                            >
                                Cancelar
                            </button>
                            <button
                                disabled={actionLoading}
                                onClick={() => handleUpdateStatus(pendingActionType)}
                                className={`px-5 py-2.5 rounded-xl text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 ${pendingActionType === 'Aprobado' ? 'bg-emerald-600 hover:bg-emerald-700' : pendingActionType === 'Rechazado' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'} ${actionLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                            >
                                {actionLoading ? 'Procesando...' : 'Confirmar y Proceder'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}