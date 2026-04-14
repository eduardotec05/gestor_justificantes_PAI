import React, { useState } from 'react';
import { LayoutDashboard, FileText, PlusCircle, ChevronLeft, Menu } from 'lucide-react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SidebarStudent() {
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setSidebarOpen] = useState(true);

    const isActive = (path) => location.pathname === path;

    return (
        <div className={`bg-white border-gray-200 flex transition-all duration-300 z-50 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] md:shadow-sm
            flex-row fixed bottom-0 left-0 w-full border-t border-r-0 h-16
            md:flex-col md:relative md:border-r md:border-t-0 md:h-full h-auto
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

            {/* Sidebar Menu / Bottom Nav */}
            <div className="flex-1 flex flex-row items-center justify-around md:flex-col md:justify-start md:overflow-y-auto md:py-6 md:px-3 md:space-y-2 w-full h-full">
                
                {/* Inicio */}
                <div
                    onClick={() => navigate('/home-student')}
                    className={`flex flex-col md:flex-row items-center justify-center md:justify-start md:px-3 flex-1 md:flex-none h-full md:h-auto md:py-3 rounded-xl cursor-pointer transition-all md:hover:scale-[1.02] ${isActive('/home-student') ? 'text-[var(--rose-700)] md:bg-[var(--rose-700)] md:text-white md:shadow-sm' : 'text-gray-400 md:text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] group'}`}
                >
                    <LayoutDashboard size={22} className="min-w-[22px] md:group-hover:scale-110 transition-transform mb-1 md:mb-0" />
                    <span className={`text-[10px] md:text-[15px] font-bold tracking-wide md:ml-4 text-center md:text-left ${!isSidebarOpen && 'md:hidden'}`}>Inicio</span>
                </div>

                {/* Mis Solicitudes */}
                <div 
                    onClick={() => navigate('/my-requests')}
                    className={`flex flex-col md:flex-row items-center justify-center md:justify-start md:px-3 flex-1 md:flex-none h-full md:h-auto md:py-3 rounded-xl cursor-pointer transition-all md:hover:scale-[1.02] ${isActive('/my-requests') ? 'text-[var(--rose-700)] md:bg-[var(--rose-700)] md:text-white md:shadow-sm' : 'text-gray-400 md:text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] group'}`}
                >
                    <FileText size={22} className="min-w-[22px] md:group-hover:scale-110 transition-transform mb-1 md:mb-0" />
                    <span className={`text-[10px] md:text-[15px] font-bold tracking-wide md:ml-4 text-center md:text-left ${!isSidebarOpen && 'md:hidden'}`}>Solicitudes</span>
                </div>

                {/* Nueva Solicitud */}
                <div 
                    onClick={() => navigate('/new-request')}
                    className={`flex flex-col md:flex-row items-center justify-center md:justify-start md:px-3 flex-1 md:flex-none h-full md:h-auto md:py-3 rounded-xl cursor-pointer transition-all md:hover:scale-[1.02] ${isActive('/new-request') ? 'text-[var(--rose-700)] md:bg-[var(--rose-700)] md:text-white md:shadow-sm' : 'text-gray-400 md:text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] group'}`}
                >
                    <PlusCircle size={22} className="min-w-[22px] md:group-hover:scale-110 transition-transform mb-1 md:mb-0" />
                    <span className={`text-[10px] md:text-[15px] font-bold tracking-wide md:ml-4 text-center md:text-left ${!isSidebarOpen && 'md:hidden'}`}>Nueva</span>
                </div>
            </div>

            {/* Logo de CUAltos */}
            <div className={`hidden md:flex p-4 border-t border-gray-100 justify-center transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0'}`}>
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-16 object-contain mix-blend-multiply opacity-80" />
            </div>
        </div>
    );
}
