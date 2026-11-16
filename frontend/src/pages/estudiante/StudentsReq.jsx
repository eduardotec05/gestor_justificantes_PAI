import React, { useState, useEffect } from 'react';
import SidebarStudent from '../../components/SidebarStudent';
import HeaderStudent from '../../components/HeaderStudent';
import RequestDetailModal, { getStatusStyle, getStatusIcon } from '../../components/RequestDetailModal';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateFormatter';
import { Search, FileText, Calendar, Tag, Eye } from 'lucide-react';

export default function StudentsReq() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('Todas'); // 'Todas', 'Pendientes', 'Revisadas'

    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalClosing, setIsModalClosing] = useState(false);

    const closeModal = () => {
        setIsModalClosing(true);
        setTimeout(() => {
            setIsModalOpen(false);
            setSelectedRequest(null);
            setIsModalClosing(false);
        }, 200);
    };

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const response = await api.get('/solicitudes/me');
                setRequests(response.data);
            } catch (error) {
                console.error("Error al obtener solicitudes:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const filteredRequests = requests.filter(req => {
        const matchesSearch = req.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.motivo.toLowerCase().includes(searchTerm.toLowerCase()) ||
            req.estado.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesTab = activeTab === 'Todas' ? true :
            activeTab === 'Pendientes' ? (req.estado === 'pendiente' || req.estado === 'requiere_cambios') :
                (req.estado === 'aprobado' || req.estado === 'rechazado');

        return matchesSearch && matchesTab;
    });

    return (
        <div className='flex h-screen bg-[#F8FAFC] font-sans transition-colors duration-500 overflow-hidden'>
            <SidebarStudent />

            <div className='flex-1 flex flex-col relative z-10 w-full overflow-hidden'>
                <HeaderStudent />

                <div className='flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10 pb-24 md:pb-8'>
                    <div className='max-w-7xl mx-auto space-y-8'>

                        {/* Header Section */}
                        <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up'>
                            <div>
                                <h1 className='text-3xl font-extrabold text-gray-900 tracking-tight'>
                                    Mis Solicitudes
                                </h1>
                                <p className='text-gray-500 mt-2 text-sm sm:text-base font-medium flex items-center'>
                                    <FileText className='w-4 h-4 mr-2 text-[var(--rose-700)]' />
                                    Aquí puedes consultar el estado e historial de todas tus justificaciones.
                                </p>
                            </div>


                        </div>

                        {/* Tabs & Search */}
                        <div className='flex flex-col xl:flex-row gap-6 justify-between bg-white p-2 rounded-2xl shadow-sm border border-gray-100 animate-fade-in-up delay-100'>

                            {/* Pestañas (Tabs) */}
                            <div className='flex items-center p-1 bg-gray-50/80 rounded-xl overflow-x-auto border border-gray-100'>
                                {['Todas', 'Pendientes', 'Revisadas'].map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`flex items-center px-5 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap transition-all duration-300 ${activeTab === tab
                                                ? 'bg-white text-[var(--rose-700)] shadow-sm'
                                                : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100/50'
                                            }`}
                                    >
                                        {tab}
                                        <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === tab
                                                ? 'bg-rose-100 text-[var(--rose-800)]'
                                                : 'bg-gray-200 text-gray-600'
                                            }`}>
                                            {tab === 'Todas' ? requests.length :
                                                tab === 'Pendientes' ? requests.filter(r => r.estado === 'pendiente' || r.estado === 'requiere_cambios').length :
                                                    requests.filter(r => r.estado === 'aprobado' || r.estado === 'rechazado').length}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            {/* Search */}
                            <div className='relative w-full xl:w-96 flex-shrink-0'>
                                <div className='absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none'>
                                    <Search className='h-5 w-5 text-gray-400' />
                                </div>
                                <input
                                    type='text'
                                    placeholder='Buscar...'
                                    className='block w-full pl-11 pr-4 py-3 bg-gray-50 border-transparent rounded-xl text-gray-900 placeholder-gray-400 focus:bg-white focus:border-[var(--rose-700)] focus:ring-2 focus:ring-[var(--rose-700)]/20 transition-all text-sm font-medium outline-none'
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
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
                                                    <div className='flex items-center gap-2'><FileText className='w-4 h-4' /> Folio</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'><Calendar className='w-4 h-4' /> Fecha</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'><Tag className='w-4 h-4' /> Motivo</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider'>
                                                    <div className='flex items-center gap-2'> Estado</div>
                                                </th>
                                                <th className='py-4 px-6 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right'>
                                                    Acciones
                                                </th>
                                            </tr>
                                        </thead>
                                    )}
                                    <tbody className='divide-y divide-gray-50'>
                                        {filteredRequests.map((req) => (
                                            <tr key={req.id} className='hover:bg-gray-50/80 transition-colors group cursor-pointer' onClick={() => { setSelectedRequest(req); setIsModalOpen(true); }}>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-bold text-gray-900 group-hover:text-[var(--rose-700)] transition-colors'>
                                                        {req.folio}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <p className='text-sm font-medium text-gray-600'>
                                                        {formatDate(req.fecha_inicio)}
                                                    </p>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <span className='inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-700 capitalize'>
                                                        {req.motivo.replace('_', ' ')}
                                                    </span>
                                                </td>
                                                <td className='py-4 px-6'>
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border capitalize ${getStatusStyle(req.estado)}`}>
                                                        {getStatusIcon(req.estado)}
                                                        {req.estado.replace('_', ' ')}
                                                    </span>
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
                                                        Detalles
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {loading ? (
                                    <div className='py-12 flex flex-col items-center justify-center'>
                                        <div className="w-8 h-8 border-4 border-[var(--rose-200)] border-t-[var(--rose-700)] rounded-full animate-spin"></div>
                                    </div>
                                ) : filteredRequests.length === 0 && (
                                    <div className='py-12 flex flex-col items-center justify-center text-gray-500'>
                                        <FileText className='w-12 h-12 text-gray-300 mb-4' />
                                        <p className='text-lg font-medium text-gray-600'>No tienes solicitudes registradas</p>
                                        <p className='text-sm mt-1'>Agrega una nueva solicitud para verla aquí.</p>
                                    </div>
                                )}
                            </div>

                            {/* Pagination/Footer */}
                            <div className='bg-gray-50 px-6 py-4 border-t border-gray-100 flex items-center justify-between'>
                                <p className='text-sm text-gray-500 font-medium'>
                                    Mostrando <span className='font-bold text-gray-900'>{filteredRequests.length}</span> de <span className='font-bold text-gray-900'>{requests.length}</span>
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

            <RequestDetailModal
                isOpen={isModalOpen}
                isClosing={isModalClosing}
                request={selectedRequest}
                onClose={closeModal}
            />
        </div>
    );
}
