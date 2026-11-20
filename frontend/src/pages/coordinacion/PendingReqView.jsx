import React, { useState, useEffect } from 'react';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';
import { Search, Filter, Eye, Clock, FileText, User, Hash, Calendar, X, Download, CheckCircle, XCircle, Paperclip, ExternalLink } from 'lucide-react';
import api, { resolveAssetUrl } from '../../api/axios';
import { formatDate } from '../../utils/dateFormatter';

export default function PendingReqView() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [pendingActionType, setPendingActionType] = useState(null);
    const [loading, setLoading] = useState(true);
    const [requests, setRequests] = useState([]);
    const [isModalClosing, setIsModalClosing] = useState(false);
    const [isCommentClosing, setIsCommentClosing] = useState(false);

    const closeModal = () => {
        setIsModalClosing(true);
        setTimeout(() => {
            setIsModalOpen(false);
            setSelectedRequest(null);
            setIsModalClosing(false);
        }, 200);
    };

    const closeCommentModal = () => {
        setIsCommentClosing(true);
        setTimeout(() => {
            setIsCommentModalOpen(false);
            setIsCommentClosing(false);
            setCommentText('');
            setPendingActionType(null);
        }, 200);
    };

    useEffect(() => {
        const fetchSolicitudes = async () => {
            try {
                const response = await api.get('/solicitudes/');
                // Filtrar solo las pendientes
                const pendientes = response.data.filter(s => s.estado === 'pendiente');
                setRequests(pendientes);
            } catch (error) {
                console.error("Error obteniendo solicitudes pendientes:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchSolicitudes();
    }, []);
    // Lo marcamos como en espera pero sigue en la tabla con un indicador
    const handleAction = async (request, actionType) => {
        try {
            // Mapear el tipo de acción al estado del backend
            let nuevoEstado = '';
            if (actionType === 'Aprobado') nuevoEstado = 'aprobado';
            else if (actionType === 'Rechazado') nuevoEstado = 'rechazado';
            else if (actionType === 'En Espera') nuevoEstado = 'requiere_cambios'; // Aproximación

            await api.patch(`/solicitudes/${request.id}/estado`, {
                estado: nuevoEstado,
                comentario: commentText
            });

            // Remover la solicitud procesada de la lista de pendientes local
            setRequests(prev => prev.filter(r => r.id !== request.id));

            closeCommentModal();
            closeModal();
        } catch (error) {
            console.error("Error al actualizar la solicitud:", error);
            alert("No se pudo actualizar la solicitud.");
        }
    };

    const openCommentModal = (actionType) => {
        setPendingActionType(actionType);
        setIsCommentModalOpen(true);
    };

    const filteredRequests = requests.filter(req =>
        (req.nombre_estudiante || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.codigo_estudiante || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.carrera || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.motivo || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (req.folio || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className='flex h-screen bg-[#F8FAFC] font-sans transition-colors duration-500 overflow-hidden'>
            <SidebarCoord />

            <div className='flex-1 flex flex-col relative z-10 w-full overflow-hidden'>
                <HeaderCoord />

                <div className='flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10 pb-24 md:pb-8'>
                    <div className='max-w-7xl mx-auto space-y-8'>

                        {/* Header Section */}
                        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up'>
                            <div>
                                <h1 className='text-3xl font-extrabold text-gray-900 tracking-tight'>
                                    Solicitudes pendientes
                                </h1>
                                <p className='text-gray-500 mt-2 text-sm sm:text-base font-medium flex items-center'>
                                    <Clock className='w-4 h-4 mr-2 text-[var(--rose-700)]' />
                                    Gestiona las justificaciones de faltas que requieren tu revisión.
                                </p>
                            </div>
                        </div>

                        {/* Search and Stats */}
                        <div className='flex flex-col lg:flex-row gap-6 items-center justify-between bg-white p-2 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up delay-100'>
                            <div className='relative w-full lg:w-96 flex-shrink-0'>
                                <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
                                    <Search className='h-5 w-5 text-gray-400' />
                                </div>
                                <input
                                    type='text'
                                    placeholder='Buscar por alumno, código o folio...'
                                    className='block w-full pl-11 pr-4 py-3.5 bg-gray-50 border-transparent rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[var(--rose-700)] focus:ring-2 focus:ring-[var(--rose-700)]/20 transition-all text-sm font-medium outline-none'
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>

                            <div className='flex items-center gap-6 px-4 py-2 w-full lg:w-auto overflow-x-auto'>
                                <div className='flex items-center gap-3'>
                                    <div className='w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0'>
                                        <Clock className='w-5 h-5 text-orange-600' />
                                    </div>
                                    <div>
                                        <p className='text-xs text-gray-500 font-semibold uppercase tracking-wider'>Pendientes</p>
                                        <p className='text-lg font-bold text-gray-900'>{requests.length}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* List/Table */}
                        <div className='bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden'>
                            <div className='overflow-x-auto'>
                                <table className='w-full text-left border-collapse'>
                                    {filteredRequests.length > 0 && (
                                        <thead>
                                            <tr className='bg-gray-50 border-b border-gray-100'>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'><User className='w-4 h-4' /> Alumno / Carrera</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'><Hash className='w-4 h-4' /> Código</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'><FileText className='w-4 h-4' /> Folio</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'><Calendar className='w-4 h-4' /> Fecha</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right'>
                                                    Acciones
                                                </th>
                                            </tr>
                                        </thead>
                                    )}
                                    <tbody className='divide-y divide-gray-50'>
                                        {filteredRequests.map((req) => (
                                            <tr key={req.id} className='hover:bg-gray-50/80 transition-colors group cursor-pointer'>
                                                <td className='py-4 px-6'>
                                                    <div className='flex items-center gap-4'>
                                                        {req.foto_perfil ? (
                                                            <img src={resolveAssetUrl(req.foto_perfil)} alt="Avatar" className='w-10 h-10 rounded-full object-cover shadow-sm border border-gray-100' />
                                                        ) : (
                                                            <div className='w-10 h-10 rounded-full bg-gradient-to-br from-[var(--rose-400)] to-[var(--rose-700)] flex items-center justify-center text-white font-bold shadow-sm'>
                                                                {(req.nombre_estudiante || '?').charAt(0)}
                                                            </div>
                                                        )}
                                                        <div>
                                                            <p className='text-sm font-bold text-gray-900 group-hover:text-[var(--rose-700)] transition-colors'>
                                                                {req.nombre_estudiante}
                                                            </p>
                                                            <p className='text-xs text-gray-500 font-medium mt-0.5'>{req.carrera || 'N/A'}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <span className='inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-700'>
                                                        {req.codigo_estudiante || 'N/A'}
                                                    </span>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-semibold text-gray-700 flex items-center gap-2'>
                                                        {req.folio}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-medium text-gray-600'>
                                                        {formatDate(req.fecha_inicio)}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6 text-right'>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedRequest(req);
                                                            setIsModalOpen(true);
                                                        }}
                                                        className='inline-flex items-center justify-center px-4 py-2 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-[var(--rose-700)] hover:border-[var(--rose-200)] hover:bg-rose-50 transition-all font-semibold text-sm shadow-sm group-hover:border-[var(--rose-200)]'
                                                    >
                                                        <Eye className='w-4 h-4 mr-2' />
                                                        Ver detalles
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredRequests.length === 0 && (
                                    <div className='py-12 flex flex-col items-center justify-center text-gray-500'>
                                        <FileText className='w-12 h-12 text-gray-300 mb-4' />
                                        <p className='text-lg font-medium text-gray-600'>No se encontraron solicitudes</p>
                                        <p className='text-sm mt-1'>Intenta ajustar tu búsqueda.</p>
                                    </div>
                                )}
                            </div>

                            {/* Pagination/Footer */}
                            <div className='bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between'>
                                <p className='text-sm text-gray-500 font-medium'>
                                    Mostrando <span className='font-bold text-gray-900'>{filteredRequests.length}</span> de <span className='font-bold text-gray-900'>{requests.length}</span> solicitudes
                                </p>
                                <div className='flex gap-2'>
                                    <button className='px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm font-medium hover:bg-gray-50 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed' disabled>
                                        Anterior
                                    </button>
                                    <button className='px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm font-medium hover:bg-gray-50 hover:text-gray-900 transition-colors'>
                                        Siguiente
                                    </button>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            {/* Modal de Detalles de la Solicitud */}
            {isModalOpen && selectedRequest && (
                <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm ${isModalClosing ? 'animate-overlay-out' : 'animate-overlay'}`}>
                    {/* Modal Container */}
                    <div className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col ${isModalClosing ? 'animate-modal-out' : 'animate-modal-pop'}`}>
                        {/* Header del Modal */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                                    Detalles de la Solicitud
                                </h3>
                                <p className="text-sm text-gray-500 font-medium mt-0.5">
                                    Información y archivo adjunto
                                </p>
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
                        </div>

                        {/* Footer del Modal (Acciones del Coordinador) */}
                        <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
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
                                className="w-full h-32 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all resize-none text-sm outline-none"
                                placeholder={`Ej. ${pendingActionType === 'Rechazado' ? 'El documento no especifica fecha exacta...' : 'Todo se encuentra en orden...'}`}
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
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
                                onClick={() => handleAction(selectedRequest, pendingActionType)}
                                className={`px-5 py-2.5 rounded-xl text-white font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 ${pendingActionType === 'Aprobado' ? 'bg-emerald-600 hover:bg-emerald-700' : pendingActionType === 'Rechazado' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'}`}
                            >
                                Confirmar y proceder
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
