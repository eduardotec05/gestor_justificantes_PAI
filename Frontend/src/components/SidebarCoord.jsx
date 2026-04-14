import React, { useState } from 'react';
import { LayoutDashboard, FileText, CheckSquare, Clock, BarChart2, ChevronDown, ChevronLeft, Menu } from 'lucide-react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SidebarCoord() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [isSolicitudesOpen, setSolicitudesOpen] = useState(true);

    const isActive = (path) => location.pathname === path;
    const isSolicitudesActive = isActive('/pending-requests') || isActive('/checked-requests');

    return (
        <div className={`bg-white border-gray-200 flex transition-all duration-300 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] md:shadow-sm
            flex-row fixed bottom-0 left-0 w-full border-t border-r-0 h-16
            md:flex-col md:relative md:border-r md:border-t-0 md:h-full md:block
            ${isSidebarOpen ? 'md:w-64' : 'md:w-20'}
        `}>
            {/* Logos Area - Solo Desktop */}
            <div className="hidden md:flex h-20 items-center justify-between px-4 border-b border-gray-100 flex-shrink-0">
                <div className={`flex items-center space-x-2 overflow-hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 hidden'}`}>
                    <img src={logoSIJAF} alt="SIJAF Logo" className="h-[80px] object-contain mix-blend-multiply" />
                </div>

                <button
                    onClick={() => setSidebarOpen(!isSidebarOpen)}
                    className={`text-gray-400 hover:text-[var(--rose-700)] transition-colors p-2 rounded-lg hover:bg-gray-50 flex-shrink-0 ${!isSidebarOpen && 'mx-auto'}`}
                >
                    {isSidebarOpen ? <ChevronLeft size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Menú Lateral / Barra Inferior */}
            <div className="flex-1 flex flex-row items-center justify-around md:flex-col md:justify-start md:overflow-y-auto md:py-6 md:px-3 md:space-y-2 w-full h-full">

                {/* Inicio */}
                <div
                    onClick={() => navigate('/home-coord')}
                    className={`flex flex-col md:flex-row items-center justify-center md:justify-start md:px-3 flex-1 md:flex-none h-full md:h-auto md:py-3 rounded-xl cursor-pointer transition-all md:hover:scale-[1.02] ${isActive('/home-coord') ? 'text-[var(--rose-700)] md:bg-[var(--rose-700)] md:text-white md:shadow-sm' : 'text-gray-400 md:text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] group'}`}
                >
                    <LayoutDashboard size={22} className="min-w-[22px] md:group-hover:scale-110 transition-transform mb-1 md:mb-0" />
                    <span className={`text-[10px] md:text-[15px] font-bold tracking-wide md:ml-4 text-center md:text-left ${!isSidebarOpen && 'md:hidden'}`}>Inicio</span>
                </div>

                {/* --- Versión Desktop para Solicitudes --- */}
                <div className="hidden md:block pt-2">
                    <div
                        className={`flex items-center justify-between px-3 py-3 rounded-xl cursor-pointer transition-colors group ${isSolicitudesActive && !isSidebarOpen ? 'text-[var(--rose-700)] bg-rose-50' : 'text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)]'}`}
                        onClick={() => {
                            if (!isSidebarOpen) setSidebarOpen(true);
                            setSolicitudesOpen(!isSolicitudesOpen);
                        }}
                    >
                        <div className="flex items-center">
                            <FileText size={22} className="min-w-[22px] group-hover:scale-110 transition-transform" />
                            {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Solicitudes</span>}
                        </div>
                        {isSidebarOpen && (
                            <ChevronDown size={18} className={`transition-transform duration-300 ${isSolicitudesOpen ? 'rotate-180' : ''}`} />
                        )}
                    </div>

                    {/* Submenú Desktop */}
                    {isSidebarOpen && isSolicitudesOpen && (
                        <div className="mt-2 ml-5 pl-4 border-l-2 border-gray-100 space-y-1">
                            <div 
                                onClick={() => navigate('/pending-requests')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors ${isActive('/pending-requests') ? 'text-[var(--rose-700)] bg-rose-50' : 'text-gray-500 hover:text-[var(--rose-700)] hover:bg-rose-50'}`}
                            >
                                Pendientes
                            </div>
                            <div 
                                onClick={() => navigate('/checked-requests')}
                                className={`px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors ${isActive('/checked-requests') ? 'text-[var(--rose-700)] bg-rose-50' : 'text-gray-500 hover:text-[var(--rose-700)] hover:bg-rose-50'}`}
                            >
                                Revisadas
                            </div>
                        </div>
                    )}
                </div>

                {/* --- Versión Móvil para Pendientes --- */}
                <div 
                    onClick={() => navigate('/pending-requests')}
                    className={`md:hidden flex flex-col items-center justify-center flex-1 h-full cursor-pointer transition-all ${isActive('/pending-requests') ? 'text-[var(--rose-700)]' : 'text-gray-400 hover:text-[var(--rose-700)]'}`}
                >
                    <Clock size={22} className="mb-1" />
                    <span className="text-[10px] font-bold tracking-wide text-center">Pendientes</span>
                </div>

                {/* --- Versión Móvil para Revisadas --- */}
                <div 
                    onClick={() => navigate('/checked-requests')}
                    className={`md:hidden flex flex-col items-center justify-center flex-1 h-full cursor-pointer transition-all ${isActive('/checked-requests') ? 'text-[var(--rose-700)]' : 'text-gray-400 hover:text-[var(--rose-700)]'}`}
                >
                    <CheckSquare size={22} className="mb-1" />
                    <span className="text-[10px] font-bold tracking-wide text-center">Revisadas</span>
                </div>

                {/* Estadísticas */}
                <div 
                    onClick={() => navigate('/stats')}
                    className={`flex flex-col md:flex-row items-center justify-center md:justify-start md:px-3 flex-1 md:flex-none h-full md:h-auto md:py-3 rounded-xl cursor-pointer transition-all md:hover:scale-[1.02] ${isActive('/stats') ? 'text-[var(--rose-700)] md:bg-[var(--rose-700)] md:text-white md:shadow-sm' : 'text-gray-400 md:text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] group'}`}
                >
                    <BarChart2 size={22} className="min-w-[22px] md:group-hover:scale-110 transition-transform mb-1 md:mb-0" />
                    <span className={`text-[10px] md:text-[15px] font-bold tracking-wide md:ml-4 text-center md:text-left ${!isSidebarOpen && 'md:hidden'}`}>Estadísticas</span>
                </div>
            </div>

            {/* Logo de CUAltos (Desktop) */}
            <div className={`hidden md:flex p-4 border-t border-gray-100 justify-center transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-16 object-contain mix-blend-multiply opacity-80" />
            </div>
        </div>
    );
}
