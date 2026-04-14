import React, { useState, useEffect } from 'react';
import { CircleUserRound, User, Settings, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileMenu() {
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const [avatar, setAvatar] = useState(localStorage.getItem('profileImage') || null);
    const navigate = useNavigate();

    useEffect(() => {
        const updateAvatar = () => {
            setAvatar(localStorage.getItem('profileImage') || null);
        };
        window.addEventListener('profileImageChanged', updateAvatar);
        return () => window.removeEventListener('profileImageChanged', updateAvatar);
    }, []);

    return (
        <div className="relative">
            <div
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className='flex items-center space-x-4 cursor-pointer hover:opacity-80 transition-opacity border-l border-gray-200 pl-4'
            >
                <div className="p-0.5 rounded-full shadow-sm flex items-center justify-center overflow-hidden w-11 h-11 border-2" style={{ backgroundColor: 'var(--rose-50)', borderColor: 'var(--rose-200)', color: 'var(--rose-900)' }}>
                    {avatar ? (
                        <img src={avatar} alt="User Avatar" className="w-full h-full object-cover rounded-full" />
                    ) : (
                        <CircleUserRound size={26} strokeWidth={2} />
                    )}
                </div>
            </div>

            {/* Dropdown del Perfil */}
            {showProfileMenu && (
                <div className="absolute top-14 right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all">
                    <div className="p-2">
                        <div 
                            onClick={() => {
                                setShowProfileMenu(false);
                                const isCoord = window.location.pathname.includes('coord') || 
                                                window.location.pathname.includes('pending') || 
                                                window.location.pathname.includes('checked') || 
                                                window.location.pathname.includes('stats');
                                navigate('/profile', { state: { role: isCoord ? 'coordinator' : 'student' } });
                            }} 
                            className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer rounded-xl transition-colors text-gray-700 hover:text-[var(--rose-700)]"
                        >
                            <User size={18} strokeWidth={2} />
                            <span className="text-sm font-semibold">Mi Perfil</span>
                        </div>
                        <div className="flex items-center space-x-3 p-3 hover:bg-gray-50 cursor-pointer rounded-xl transition-colors text-gray-700 hover:text-[var(--rose-700)]">
                            <Settings size={18} strokeWidth={2} />
                            <span className="text-sm font-semibold">Configuración</span>
                        </div>
                    </div>
                    <div className="p-2 border-t border-gray-100">
                        <div 
                            onClick={() => {
                                setShowProfileMenu(false);
                                navigate('/login');
                            }}
                            className="flex items-center space-x-3 p-3 hover:bg-red-50 cursor-pointer rounded-xl transition-colors text-red-600"
                        >
                            <LogOut size={18} strokeWidth={2} />
                            <span className="text-sm font-bold">Cerrar Sesión</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}