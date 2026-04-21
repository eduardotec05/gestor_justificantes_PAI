import React, { useState } from 'react';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';
import { Search, Filter, Eye, Clock, FileText, User, Hash, Calendar, X, Download, CheckCircle, XCircle, MessageSquare } from 'lucide-react';

export default function PendingReqView() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [pendingActionType, setPendingActionType] = useState(null);

    // Mock data based on user requirements (ahora con estado para ser interactivo)
    const [requests, setRequests] = useState([
        { id: 1, alumno: 'Juan Pérez García', codigo: '218349233', folio: 'JUS-2026-001', fecha: '25 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Enfermedad', descripcion: 'Infección estomacal severa que requirió reposo absoluto.', archivo: 'receta_medica_Juan.pdf', estado: 'Pendiente' },
        { id: 2, alumno: 'María Fernanda López', codigo: '219834712', folio: 'JUS-2026-002', fecha: '24 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Enfermedad', descripcion: 'Cita programada con especialista y estudios médicos por la mañana.', archivo: 'constancia_imss.pdf', estado: 'Pendiente' },
        { id: 3, alumno: 'Carlos Ruiz Sánchez', codigo: '217483921', folio: 'JUS-2026-003', fecha: '23 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Causas Académicas', descripcion: 'Participación como ponente en el Congreso Estatal de Redes Universitarias.', archivo: 'constancia_congreso.pdf', estado: 'Pendiente' },
        { id: 4, alumno: 'Ana Sofía Martínez', codigo: '220192834', folio: 'JUS-2026-004', fecha: '22 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Causas Académicas', descripcion: 'Representación de CUAltos en la Olimpiada Regional de Computación.', archivo: 'oficio_olimpiada.pdf', estado: 'Pendiente' },
        { id: 5, alumno: 'Luis Alfonso Hernández', codigo: '216584930', folio: 'JUS-2026-005', fecha: '21 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Enfermedad', descripcion: 'Cuadro de gripe fuerte con fiebre alta.', archivo: 'receta_farmacia.pdf', estado: 'Pendiente' },
    ]);

    const handleAction = (request, actionType) => {
        if (actionType === 'En Espera') {
            // Lo marcamos como en espera pero sigue en la tabla con un indicador
            setRequests(prev => prev.map(r => r.id === request.id ? { ...r, estado: 'En Espera' } : r));
        } else {
            // Aprobar o Rechazar remueve la solicitud de pendientes
            setRequests(prev => prev.filter(r => r.id !== request.id));
        }
        setIsModalOpen(false);
        setIsCommentModalOpen(false);
        setCommentText('');
        setPendingActionType(null);
    };

    const openCommentModal = (actionType) => {
        setPendingActionType(actionType);
        setIsCommentModalOpen(true);
    };

    const filteredRequests = requests.filter(req =>
        req.alumno.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.codigo.includes(searchTerm) ||
        req.folio.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className='flex h-screen bg-[#F8FAFC] font-sans transition-colors duration-500 overflow-hidden'>
            <SidebarCoord />

            <div className='flex-1 flex flex-col relative z-10 w-full overflow-hidden'>
                <HeaderCoord />

                <div className='flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10 pb-24 md:pb-8'>
                    <div className='max-w-7xl mx-auto space-y-8'>

                        {/* Header Section */}
                        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4'>
                            <div>
                                <h1 className='text-3xl font-extrabold text-gray-900 tracking-tight'>
                                    Solicitudes Pendientes
                                </h1>
                                <p className='text-gray-500 mt-2 text-sm sm:text-base font-medium flex items-center'>
                                    <Clock className='w-4 h-4 mr-2 text-[var(--rose-700)]' />
                                    Gestiona las justificaciones de faltas que requieren tu revisión.
                                </p>
                            </div>

                            <div className='flex items-center gap-3'>
                                <button className='flex items-center justify-center px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 font-semibold text-sm hover:bg-gray-50 hover:text-[var(--rose-700)] hover:border-gray-300 transition-all shadow-sm'>
                                    <Filter className='w-4 h-4 mr-2' />
                                    Filtrar
                                </button>
                            </div>
                        </div>

                        {/* Search and Stats */}
                        <div className='flex flex-col lg:flex-row gap-6 items-center justify-between bg-white p-2 rounded-2xl shadow-sm border border-gray-100'>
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
                                    <tbody className='divide-y divide-gray-50'>
                                        {filteredRequests.map((req) => (
                                            <tr key={req.id} className='hover:bg-gray-50/80 transition-colors group cursor-pointer'>
                                                <td className='py-4 px-6'>
                                                    <div className='flex items-center gap-4'>
                                                        <div className='w-10 h-10 rounded-full bg-gradient-to-br from-[var(--rose-600)] to-[var(--rose-800)] flex items-center justify-center text-white font-bold shadow-sm'>
                                                            {req.alumno.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className='text-sm font-bold text-gray-900 group-hover:text-[var(--rose-700)] transition-colors'>
                                                                {req.alumno}
                                                            </p>
                                                            <p className='text-xs text-gray-500 font-medium mt-0.5'>{req.carrera}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <span className='inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-700'>
                                                        {req.codigo}
                                                    </span>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-semibold text-gray-700 flex items-center gap-2'>
                                                        {req.folio}
                                                        {req.estado === 'En Espera' && (
                                                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm" title="En Espera"></span>
                                                        )}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-medium text-gray-600'>
                                                        {req.fecha}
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
                                                        Ver Detalles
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
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
                    {/* Modal Container */}
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col transform transition-all duration-300 scale-100 opacity-100">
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
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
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
                                    <p className="text-base font-bold text-gray-900">{selectedRequest.alumno}</p>
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Hash className="w-3.5 h-3.5" />Código</p>
                                    <p className="text-base font-bold text-gray-900">{selectedRequest.codigo}</p>
                                </div>
                                
                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Fecha de Expedición</p>
                                    <p className="text-base font-medium text-gray-900">{selectedRequest.fecha}</p>
                                </div>
                                <div className="col-span-2 sm:col-span-1">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Motivo / Causa</p>
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-sm font-semibold bg-orange-100 text-orange-800">
                                        {selectedRequest.motivo}
                                    </span>
                                </div>
                                
                                <div className="col-span-2">
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Descripción</p>
                                    <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-700 leading-relaxed min-h-[60px]">
                                        {selectedRequest.descripcion}
                                    </div>
                                </div>
                            </div>

                            {/* Documento Adjunto (Visualización/Descarga) */}
                            <div className="pt-2">
                                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Archivo Adjunto</p>
                                <div className="flex items-center justify-between p-4 bg-gray-50 border border-gray-100 rounded-2xl group transition-all hover:border-[var(--rose-200)] hover:bg-[var(--rose-50)]/30">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-gray-100">
                                            <FileText className="w-6 h-6 text-[var(--rose-600)]" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-[var(--rose-700)] transition-colors">
                                                {selectedRequest.archivo || 'documento_adjunto.pdf'}
                                            </p>
                                            <p className="text-xs text-gray-500 font-medium mt-0.5">Documento PDF</p>
                                        </div>
                                    </div>
                                    <button 
                                        className="p-2 sm:px-4 sm:py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:text-[var(--rose-700)] hover:border-[var(--rose-300)] hover:bg-rose-50 transition-all flex items-center gap-2 shadow-sm font-semibold text-sm"
                                        title="Descargar o ver archivo"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span className="hidden sm:inline">Descargar</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Footer del Modal (Acciones del Coordinador) */}
                        <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                                <button 
                                    onClick={() => openCommentModal('En Espera')}
                                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-300 font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-1.5 sm:gap-2"
                                >
                                    <Clock className="w-4 h-4" />
                                    <span className="hidden sm:inline">En Espera</span>
                                </button>
                                <button 
                                    onClick={() => openCommentModal('Rechazado')}
                                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-xl bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 font-semibold text-sm shadow-sm transition-all flex items-center justify-center gap-1.5 sm:gap-2"
                                >
                                    <XCircle className="w-4 h-4" />
                                    Rechazar
                                </button>
                                <button 
                                    onClick={() => openCommentModal('Aprobado')}
                                    className="flex-1 sm:flex-none px-3 sm:px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-1.5 sm:gap-2"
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
                <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm transition-all duration-300">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col transform transition-all duration-300 scale-100 opacity-100">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white">
                            <h3 className={`text-lg font-bold tracking-tight flex items-center gap-2 ${pendingActionType === 'Aprobado' ? 'text-emerald-700' : pendingActionType === 'Rechazado' ? 'text-red-700' : 'text-amber-700'}`}>
                                {pendingActionType === 'Aprobado' && <CheckCircle className="w-5 h-5" />}
                                {pendingActionType === 'Rechazado' && <XCircle className="w-5 h-5" />}
                                {pendingActionType === 'En Espera' && <Clock className="w-5 h-5" />}
                                {pendingActionType === 'Aprobado' ? 'Confirmar Aprobación' : pendingActionType === 'Rechazado' ? 'Confirmar Rechazo' : 'Poner en Espera'}
                            </h3>
                            <button 
                                onClick={() => setIsCommentModalOpen(false)}
                                className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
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
                                onClick={() => setIsCommentModalOpen(false)}
                                className="px-5 py-2.5 rounded-xl text-gray-500 font-semibold text-sm hover:bg-gray-200 hover:text-gray-800 transition-colors"
                            >
                                Cancelar
                            </button>
                            <button 
                                onClick={() => handleAction(selectedRequest, pendingActionType)}
                                className={`px-5 py-2.5 rounded-xl text-white font-semibold text-sm shadow-md transition-all flex items-center justify-center gap-2 ${pendingActionType === 'Aprobado' ? 'bg-emerald-600 hover:bg-emerald-700' : pendingActionType === 'Rechazado' ? 'bg-red-600 hover:bg-red-700' : 'bg-amber-500 hover:bg-amber-600'}`}
                            >
                                Confirmar y Proceder
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
