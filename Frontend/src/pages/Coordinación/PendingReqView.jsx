import React, { useState } from 'react';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderCoord from '../../components/HeaderCoord';
import { Search, Filter, Eye, Clock, FileText, User, Hash, Calendar } from 'lucide-react';

export default function PendingReqView() {
    const [searchTerm, setSearchTerm] = useState('');

    // Mock data based on user requirements
    const mockRequests = [
        { id: 1, alumno: 'Juan Pérez García', codigo: '218349233', folio: 'JUS-2026-001', fecha: '25 Mar 2026', carrera: 'Lic. Ing. en Computación' },
        { id: 2, alumno: 'María Fernanda López', codigo: '219834712', folio: 'JUS-2026-002', fecha: '24 Mar 2026', carrera: 'Lic. Ing. en Computación' },
        { id: 3, alumno: 'Carlos Ruiz Sánchez', codigo: '217483921', folio: 'JUS-2026-003', fecha: '23 Mar 2026', carrera: 'Lic. Ing. en Computación' },
        { id: 4, alumno: 'Ana Sofía Martínez', codigo: '220192834', folio: 'JUS-2026-004', fecha: '22 Mar 2026', carrera: 'Lic. Ing. en Computación' },
        { id: 5, alumno: 'Luis Alfonso Hernández', codigo: '216584930', folio: 'JUS-2026-005', fecha: '21 Mar 2026', carrera: 'Lic. Ing. en Computación' },
    ];

    const filteredRequests = mockRequests.filter(req =>
        req.alumno.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.codigo.includes(searchTerm) ||
        req.folio.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className='flex h-screen bg-[#F8FAFC] font-sans transition-colors duration-500 overflow-hidden'>
            <SidebarCoord />

            <div className='flex-1 flex flex-col relative z-10 w-full overflow-hidden'>
                <HeaderCoord />

                <div className='flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10'>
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
                                        <p className='text-lg font-bold text-gray-900'>{mockRequests.length}</p>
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
                                                    <p className='text-sm font-semibold text-gray-700'>
                                                        {req.folio}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-medium text-gray-600'>
                                                        {req.fecha}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6 text-right'>
                                                    <button className='inline-flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-[var(--rose-700)] hover:bg-rose-50 transition-colors' title="Ver detalles">
                                                        <Eye className='w-5 h-5' />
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
                                    Mostrando <span className='font-bold text-gray-900'>{filteredRequests.length}</span> de <span className='font-bold text-gray-900'>{mockRequests.length}</span> solicitudes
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
        </div>
    );
}
