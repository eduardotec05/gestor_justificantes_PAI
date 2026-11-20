import React, { useState, useRef, useEffect } from 'react';
import { CircleUserRound, User, LogOut, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl } from '../api/axios';

export default function ProfileMenu() {
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const containerRef = useRef(null);
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    // Foto de perfil del contexto
    const avatar = user?.foto_perfil ? resolveAssetUrl(user.foto_perfil) : null;

    // Cerrar al hacer clic fuera
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setShowProfileMenu(false);
            }
        };

        if (showProfileMenu) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [showProfileMenu]);

    return (
        <div className="relative" ref={containerRef}>
            <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center space-x-3 cursor-pointer border-l border-gray-200 pl-4 focus:outline-none group"
                aria-label="Menú de perfil"
            >
                <div 
                    className="p-0.5 rounded-full shadow-sm flex items-center justify-center overflow-hidden w-11 h-11 border-2 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md group-active:scale-95" 
                    style={{ backgroundColor: 'var(--rose-50)', borderColor: 'var(--rose-200)', color: 'var(--rose-900)' }}
                >
                    {avatar ? (
                        <img src={avatar} alt="User Avatar" className="w-full h-full object-cover rounded-full" />
                    ) : (
                        <CircleUserRound size={26} strokeWidth={2} />
                    )}
                </div>
            </button>

            {/* Dropdown del Perfil con animación */}
            {showProfileMenu && (
                <div className="absolute top-14 right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 transform origin-top-right animate-dropdown">
                    <div className="p-2">
                        {user?.rol === 'admin' && (
                            <div
                                onClick={() => {
                                    setShowProfileMenu(false);
                                    navigate('/admin/dashboard');
                                }}
                                className="flex items-center space-x-3 p-3 hover:bg-rose-50 cursor-pointer rounded-xl transition-all duration-200 text-[var(--rose-700)] hover:translate-x-1"
                            >
                                <LayoutDashboard size={18} strokeWidth={2} />
                                <span className="text-sm font-semibold">Panel Admin</span>
                            </div>
                        )}
                        <div
                            onClick={() => {
                                setShowProfileMenu(false);
                                const isCoord = window.location.pathname.includes('coord') ||
                                    window.location.pathname.includes('pending') ||
                                    window.location.pathname.includes('checked') ||
                                    window.location.pathname.includes('stats');
                                navigate('/profile', { state: { role: isCoord ? 'coordinator' : 'student' } });
                            }}
                            className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer rounded-xl transition-all duration-200 text-gray-700 hover:text-[var(--rose-700)] hover:translate-x-1"
                        >
                            <User size={18} strokeWidth={2} />
                            <span className="text-sm font-semibold">Mi perfil</span>
                        </div>
                    </div>
                    <div className="p-2 border-t border-gray-100">
                        <div
                            onClick={() => {
                                setShowProfileMenu(false);
                                logout();
                                navigate('/login');
                            }}
                            className="flex items-center space-x-3 p-3 hover:bg-red-50 cursor-pointer rounded-xl transition-all duration-200 text-red-600 hover:translate-x-1"
                        >
                            <LogOut size={18} strokeWidth={2} />
                            <span className="text-sm font-bold">Cerrar sesión</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}