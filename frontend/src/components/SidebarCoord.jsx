import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, CheckSquare, Clock, BarChart2, ChevronDown, ChevronLeft, Menu, X } from 'lucide-react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SidebarCoord() {
    const navigate = useNavigate();
    const location = useLocation();
    
    const [isSidebarOpen, setSidebarOpen] = useState(typeof window !== 'undefined' ? window.innerWidth > 768 : true);
    const [isSolicitudesOpen, setSolicitudesOpen] = useState(true);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) setSidebarOpen(true);
            else setSidebarOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const isActive = (path) => location.pathname === path;
    const isSolicitudesActive = isActive('/pending-requests') || isActive('/checked-requests');

    const navItemBase = "flex items-center px-3 py-3 rounded-xl cursor-pointer transition-all hover:scale-[1.02]";
    const navItemActive = `${navItemBase} shadow-sm bg-[var(--rose-700)] text-white`;
    const navItemInactive = `${navItemBase} text-gray-600 hover:bg-gray-50 hover:text-[var(--rose-700)] group`;

    return (
        <>
            {/* Botón flotante para abrir menú en móvil */}
            <button 
                onClick={() => setSidebarOpen(true)}
                className={`md:hidden fixed top-5 left-5 z-40 p-2.5 bg-white/80 backdrop-blur-md border border-gray-200 rounded-xl shadow-lg text-gray-700 hover:text-[var(--rose-700)] transition-opacity duration-300 ${isSidebarOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            >
                <Menu size={24} />
            </button>

            {/* Overlay obscuro para móviles */}
            <div 
                className={`md:hidden fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar Principal */}
            <div className={`fixed inset-y-0 left-0 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 z-50 shadow-2xl md:shadow-sm h-full
                md:relative md:translate-x-0
                ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:w-20'}
            `}>
                {/* Logos Area */}
                <div className="h-20 flex items-center justify-between px-4 border-b border-gray-100 flex-shrink-0">
                    <div className={`flex items-center space-x-2 overflow-hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 hidden'}`}>
                        <img src={logoSIJAF} alt="SIJAF Logo" className="h-[80px] object-contain mix-blend-multiply" />
                    </div>
                    
                    {/* Botón Cerrar/Colapsar */}
                    <button
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                        className={`text-gray-400 hover:text-[var(--rose-700)] transition-colors p-2 rounded-lg hover:bg-gray-50 flex-shrink-0 ${!isSidebarOpen && 'mx-auto'}`}
                    >
                        {isSidebarOpen ? (
                            <span className="md:hidden"><X size={24} /></span>
                        ) : (
                            <Menu size={24} className="hidden md:block" />
                        )}
                        <span className="hidden md:inline">{isSidebarOpen && <ChevronLeft size={24} />}</span>
                    </button>
                </div>

                {/* Sidebar Menu */}
                <div className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
                    
                    {/* Inicio */}
                    <div onClick={() => navigate('/home-coord')} className={isActive('/home-coord') ? navItemActive : navItemInactive}>
                        <LayoutDashboard size={22} className={`min-w-[22px] ${!isActive('/home-coord') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Inicio</span>}
                    </div>

                    {/* Solicitudes Dropdown */}
                    <div className="pt-2">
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

                        {/* Submenú Desktop & Mobile (Drawer) */}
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

                    {/* Estadísticas */}
                    <div onClick={() => navigate('/stats')} className={isActive('/stats') ? navItemActive : navItemInactive}>
                        <BarChart2 size={22} className={`min-w-[22px] ${!isActive('/stats') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Estadísticas</span>}
                    </div>
                </div>

                {/* Logo de CUAltos */}
                <div className={`p-4 border-t border-gray-100 flex justify-center transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                    <img src={logoCUAltos} alt="CUAltos Logo" className="h-16 object-contain mix-blend-multiply opacity-80" />
                </div>
            </div>
        </>
    );
}
