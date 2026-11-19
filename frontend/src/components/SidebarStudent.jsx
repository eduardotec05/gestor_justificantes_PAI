import React, { useState, useEffect } from 'react';
import { LayoutDashboard, FileText, PlusCircle, ChevronLeft, Menu, X } from 'lucide-react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SidebarStudent() {
    const navigate = useNavigate();
    const location = useLocation();
    
    // En móviles iniciará cerrado, en compu abierto.
    const [isSidebarOpen, setSidebarOpen] = useState(typeof window !== 'undefined' ? window.innerWidth > 768 : true);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) setSidebarOpen(true);
            else setSidebarOpen(false);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const isActive = (path) => location.pathname === path;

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
                    <div onClick={() => navigate('/home-student')} className={isActive('/home-student') ? navItemActive : navItemInactive}>
                        <LayoutDashboard size={22} className={`min-w-[22px] ${!isActive('/home-student') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Inicio</span>}
                    </div>

                    {/* Mis solicitudes */}
                    <div onClick={() => navigate('/my-requests')} className={isActive('/my-requests') ? navItemActive : navItemInactive}>
                        <FileText size={22} className={`min-w-[22px] ${!isActive('/my-requests') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Mis solicitudes</span>}
                    </div>

                    {/* Nueva solicitud */}
                    <div onClick={() => navigate('/new-request')} className={isActive('/new-request') ? navItemActive : navItemInactive}>
                        <PlusCircle size={22} className={`min-w-[22px] ${!isActive('/new-request') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-4 font-bold text-[15px] tracking-wide">Nueva solicitud</span>}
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
