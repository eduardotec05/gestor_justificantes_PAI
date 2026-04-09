import React, { useState } from 'react';
import { LayoutDashboard, FileText, BarChart2, ChevronDown, ChevronLeft, Menu } from 'lucide-react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import { useNavigate } from 'react-router-dom';

export default function SidebarCoord() {
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [isSolicitudesOpen, setSolicitudesOpen] = useState(true);

    return (
        <div
            className={`bg-white border-r border-gray-200 flex flex-col transition-all duration-300 relative z-20 shadow-sm ${isSidebarOpen ? 'w-64' : 'w-20'}`}
        >
            {/* Logos Area */}
            <div className="h-20 flex items-center justify-between px-4 border-b border-gray-100 flex-shrink-0">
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

            {/* Sidebar Menu */}
            <div className="flex-1 overflow-y-auto py-6 px-3 space-y-2">

                {/* Inicio */}
                <div
                    onClick={() => navigate('/home-coord')}
                    className="flex items-center px-3 py-3 rounded-xl cursor-pointer transition-all hover:scale-[1.02] shadow-sm"
                    style={{ backgroundColor: 'var(--rose-700)', color: 'white' }}
                >
                    <LayoutDashboard size={22} className="min-w-[22px]" />
                    {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Inicio</span>}
                </div>

                {/* Solicitudes Dropdown */}
                <div className="pt-2">
                    <div
                        className="flex items-center justify-between px-3 py-3 rounded-xl cursor-pointer text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] transition-colors group"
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

                    {/* Submenú de Solicitudes */}
                    {isSidebarOpen && isSolicitudesOpen && (
                        <div className="mt-2 ml-5 pl-4 border-l-2 border-gray-100 space-y-1">
                            <div 
                                onClick={() => navigate('/pending-requests')}
                                className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-[var(--rose-700)] hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                            >
                                Pendientes
                            </div>
                            <div 
                                onClick={() => navigate('/checked-requests')}
                                className="px-4 py-2 text-sm font-semibold text-gray-500 hover:text-[var(--rose-700)] hover:bg-rose-50 rounded-lg cursor-pointer transition-colors"
                            >
                                Revisadas
                            </div>
                        </div>
                    )}
                </div>

                {/* Estadísticas */}
                <div 
                    onClick={() => navigate('/stats')}
                    className="flex items-center px-3 py-3 rounded-xl cursor-pointer text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] transition-colors group"
                >
                    <BarChart2 size={22} className="min-w-[22px] group-hover:scale-110 transition-transform" />
                    {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Estadísticas</span>}
                </div>
            </div>

            {/* Logo de CUAltos */}
            <div className={`p-4 border-t border-gray-100 flex justify-center transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-16 object-contain mix-blend-multiply opacity-80" />
            </div>
        </div>
    );
}
