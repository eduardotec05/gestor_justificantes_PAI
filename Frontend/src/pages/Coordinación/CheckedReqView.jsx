import React, { useState } from 'react';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';
import { Search, Filter, Eye, CheckCircle, XCircle, FileText, User, Hash, Calendar, X, Download, History, MessageSquare } from 'lucide-react';

export default function CheckedReqView() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Mock data for already processed requests
    const [requests] = useState([
        { id: 101, alumno: 'Pedro Gómez Ruiz', codigo: '215340123', folio: 'JUS-2026-006', fecha: '20 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Enfermedad', descripcion: 'Extracción de muela del juicio.', archivo: 'receta_dentista.pdf', estado: 'Aprobado', comentariosResolucion: 'Documentación válida, cumple con los requisitos del servicio médico universitario.' },
        { id: 102, alumno: 'Laura Martínez Soto', codigo: '218394012', folio: 'JUS-2026-007', fecha: '19 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Causas Académicas', descripcion: 'Visita de campo a planta procesadora en el estado de Jalisco.', archivo: 'oficio_practica.pdf', estado: 'Rechazado', comentariosResolucion: 'El documento no está firmado por el profesor titular de la práctica académica.' },
        { id: 103, alumno: 'Miguel Ángel Torres', codigo: '217482931', folio: 'JUS-2026-008', fecha: '15 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Enfermedad', descripcion: 'Cuadro agudo de influenza tipo A.', archivo: 'imss_influenza.pdf', estado: 'Aprobado', comentariosResolucion: '' },
        { id: 104, alumno: 'Diana Valeria Flores', codigo: '220182745', folio: 'JUS-2026-009', fecha: '12 Mar 2026', carrera: 'Lic. Ing. en Computación', motivo: 'Causas Académicas', descripcion: 'Participación en el hackathon estatal de programación.', archivo: 'registro_hackathon.pdf', estado: 'Aprobado', comentariosResolucion: 'Evento avalado por la coordinación académica.' },
    ]);

    const filteredRequests = requests.filter(req =>
        req.alumno.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.codigo.includes(searchTerm) ||
        req.folio.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadge = (estado) => {
        if (estado === 'Aprobado') {
            return (
                <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200">
                    <CheckCircle className="w-3.5 h-3.5 mr-1" />
                    Aprobado
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-red-100 text-red-700 border border-red-200">
                <XCircle className="w-3.5 h-3.5 mr-1" />
                Rechazado
            </span>
        );
    };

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
                                    Historial de Solicitudes
                                </h1>
                                <p className='text-gray-500 mt-2 text-sm sm:text-base font-medium flex items-center'>
                                    <History className='w-4 h-4 mr-2 text-[var(--rose-700)]' />
                                    Visualiza las justificaciones que ya han sido aprobadas o rechazadas.
                                </p>
                            </div>

                            <div className='flex items-center gap-3'>
                                <button className='flex items-center justify-center px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-gray-700 font-semibold text-sm hover:bg-gray-50 hover:text-[var(--rose-700)] hover:border-gray-300 transition-all shadow-sm'>
                                    <Filter className='w-4 h-4 mr-2' />
                                    Filtros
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
                                    <div className='w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0'>
                                        <CheckCircle className='w-5 h-5 text-emerald-600' />
                                    </div>
                                    <div>
                                        <p className='text-xs text-gray-500 font-semibold uppercase tracking-wider'>Aprobados</p>
                                        <p className='text-lg font-bold text-gray-900'>{requests.filter(r => r.estado === 'Aprobado').length}</p>
                                    </div>
                                </div>
                                <div className="h-8 w-px bg-gray-200 mx-2"></div>
                                <div className='flex items-center gap-3'>
                                    <div className='w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0'>
                                        <XCircle className='w-5 h-5 text-red-600' />
                                    </div>
                                    <div>
                                        <p className='text-xs text-gray-500 font-semibold uppercase tracking-wider'>Rechazados</p>
                                        <p className='text-lg font-bold text-gray-900'>{requests.filter(r => r.estado === 'Rechazado').length}</p>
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
                                                Estado
                                            </th>
                                            <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                <div className='flex items-center gap-2'><Calendar className='w-4 h-4' /> Fecha Emitida</div>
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
                                                    {getStatusBadge(req.estado)}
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
                                                        Consultar
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {filteredRequests.length === 0 && (
                                    <div className='py-12 flex flex-col items-center justify-center text-gray-500'>
                                        <History className='w-12 h-12 text-gray-300 mb-4' />
                                        <p className='text-lg font-medium text-gray-600'>No se encontró historial</p>
                                        <p className='text-sm mt-1'>Intenta ajustar tu búsqueda.</p>
                                    </div>
                                )}
                            </div>

                            {/* Pagination/Footer */}
                            <div className='bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between'>
                                <p className='text-sm text-gray-500 font-medium'>
                                    Mostrando <span className='font-bold text-gray-900'>{filteredRequests.length}</span> de <span className='font-bold text-gray-900'>{requests.length}</span> registros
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

            {/* Modal de Detalles (Solo lectura) */}
            {isModalOpen && selectedRequest && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm transition-all duration-300">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col transform transition-all duration-300 scale-100 opacity-100">
                        {/* Header del Modal */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
                            <div className="flex items-center gap-3">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                                        Justificante {selectedRequest.folio}
                                    </h3>
                                    <p className="text-sm text-gray-500 font-medium mt-0.5">
                                        Historial de trámite
                                    </p>
                                </div>
                                {getStatusBadge(selectedRequest.estado)}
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
                            {/* Comentarios de resolución si existen */}
                            {selectedRequest.comentariosResolucion && (
                                <div className={`p-4 rounded-xl border ${selectedRequest.estado === 'Aprobado' ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                                    <h4 className={`text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1 ${selectedRequest.estado === 'Aprobado' ? 'text-emerald-800' : 'text-red-800'}`}>
                                        <MessageSquare className="w-4 h-4" /> Comentarios de Resolución
                                    </h4>
                                    <p className={`text-sm ${selectedRequest.estado === 'Aprobado' ? 'text-emerald-900' : 'text-red-900'}`}>
                                        {selectedRequest.comentariosResolucion}
                                    </p>
                                </div>
                            )}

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
                                        title="Descargar archivo"
                                    >
                                        <Download className="w-4 h-4" />
                                        <span className="hidden sm:inline">Descargar</span>
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Footer del Modal */}
                        <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-4 rounded-b-2xl">
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="px-5 py-2.5 rounded-xl text-gray-700 font-semibold text-sm hover:bg-gray-200 shadow-sm transition-colors border border-gray-300 bg-white"
                            >
                                Cerrar Ventana
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
