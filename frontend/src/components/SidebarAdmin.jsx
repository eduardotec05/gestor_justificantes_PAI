import React, { useState, useEffect } from 'react';
import { LayoutDashboard, GraduationCap, Users, ShieldAlert, FileText, ChevronLeft, Menu, X } from 'lucide-react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import { useNavigate, useLocation } from 'react-router-dom';

export default function SidebarAdmin() {
    const navigate = useNavigate();
    const location = useLocation();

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

    const navItemBase = "flex items-center px-3 py-3 rounded-xl cursor-pointer transition-all hover:scale-[1.01]";
    const navItemActive = `${navItemBase} shadow-sm bg-[var(--rose-700)] text-white`;
    const navItemInactive = `${navItemBase} text-gray-600 hover:bg-orange-50 hover:text-[var(--rose-700)] group`;

    return (
        <>
            {/* Botón flotante móvil */}
            <button 
                onClick={() => setSidebarOpen(true)}
                className={`md:hidden fixed top-5 left-5 z-40 p-2.5 bg-white/80 backdrop-blur-md border border-gray-200 rounded-xl shadow-lg text-gray-700 hover:text-[var(--rose-700)] transition-opacity duration-300 ${isSidebarOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
                aria-label="Abrir menú"
            >
                <Menu size={24} />
            </button>

            {/* Overlay móvil */}
            <div 
                className={`md:hidden fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={() => setSidebarOpen(false)}
            />

            {/* Sidebar Principal */}
            <div className={`fixed inset-y-0 left-0 bg-white border-r border-gray-200 flex flex-col transition-all duration-300 z-50 shadow-2xl md:shadow-sm h-full
                md:relative md:translate-x-0
                ${isSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:w-20'}
            `}>
                {/* Cabecera con Logo SIJAF */}
                <div className="h-20 flex items-center justify-between px-4 border-b border-gray-100 flex-shrink-0">
                    <div className={`flex items-center space-x-2 overflow-hidden transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 w-0 hidden'}`}>
                        <img src={logoSIJAF} alt="SIJAF Logo" className="h-[80px] object-contain mix-blend-multiply" />
                    </div>
                    
                    <button
                        onClick={() => setSidebarOpen(!isSidebarOpen)}
                        className={`text-gray-400 hover:text-[var(--rose-700)] transition-colors p-2 rounded-lg hover:bg-gray-50 flex-shrink-0 ${!isSidebarOpen && 'mx-auto'}`}
                        aria-label={isSidebarOpen ? "Colapsar menú" : "Expandir menú"}
                    >
                        {isSidebarOpen ? (
                            <span className="md:hidden"><X size={24} /></span>
                        ) : (
                            <Menu size={24} className="hidden md:block" />
                        )}
                        <span className="hidden md:inline">{isSidebarOpen && <ChevronLeft size={24} />}</span>
                    </button>
                </div>

                {/* Badge de Rol */}
                {isSidebarOpen && (
                    <div className="mx-4 mt-3 px-3 py-1.5 bg-orange-50 border border-orange-100 rounded-lg text-center">
                        <span className="text-[11px] font-bold text-[var(--rose-700)] tracking-wide">
                            Panel de administración
                        </span>
                    </div>
                )}

                {/* Navegación */}
                <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1.5">
                    {/* Panel General */}
                    <div onClick={() => navigate('/admin/dashboard')} className={isActive('/admin/dashboard') ? navItemActive : navItemInactive}>
                        <LayoutDashboard size={21} className={`min-w-[21px] ${!isActive('/admin/dashboard') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-3.5 font-bold text-sm">Panel general</span>}
                    </div>

                    {/* Apartado Específico: Coordinadores */}
                    <div onClick={() => navigate('/admin/coordinadores')} className={isActive('/admin/coordinadores') ? navItemActive : navItemInactive}>
                        <GraduationCap size={21} className={`min-w-[21px] ${!isActive('/admin/coordinadores') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-3.5 font-bold text-sm">Coordinadores</span>}
                    </div>

                    {/* Usuarios */}
                    <div onClick={() => navigate('/admin/users')} className={isActive('/admin/users') ? navItemActive : navItemInactive}>
                        <Users size={21} className={`min-w-[21px] ${!isActive('/admin/users') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-3.5 font-bold text-sm">Usuarios del sistema</span>}
                    </div>

                    {/* Bitácora de Auditoría */}
                    <div onClick={() => navigate('/admin/auditoria')} className={isActive('/admin/auditoria') ? navItemActive : navItemInactive}>
                        <ShieldAlert size={21} className={`min-w-[21px] ${!isActive('/admin/auditoria') && 'group-hover:scale-110 transition-transform'}`} />
                        {isSidebarOpen && <span className="ml-3.5 font-bold text-sm">Bitácora de auditoría</span>}
                    </div>

                    {/* Vista de Solicitudes */}
                    <div className="pt-3 border-t border-gray-100 mt-3">
                        {isSidebarOpen && (
                            <span className="text-[10px] font-semibold text-gray-400 px-3">
                                Vista de coordinación
                            </span>
                        )}
                        <div onClick={() => navigate('/pending-requests')} className={`mt-1.5 ${isActive('/pending-requests') ? navItemActive : navItemInactive}`}>
                            <FileText size={21} className={`min-w-[21px] ${!isActive('/pending-requests') && 'group-hover:scale-110 transition-transform'}`} />
                            {isSidebarOpen && <span className="ml-3.5 font-bold text-sm">Bandeja de solicitudes</span>}
                        </div>
                    </div>
                </div>

                {/* Pie con Logo CUAltos */}
                <div className={`p-4 border-t border-gray-100 flex justify-center transition-opacity duration-300 ${isSidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
                    <img src={logoCUAltos} alt="CUAltos Logo" className="h-14 object-contain mix-blend-multiply opacity-80" />
                </div>
            </div>
        </>
    );
}
