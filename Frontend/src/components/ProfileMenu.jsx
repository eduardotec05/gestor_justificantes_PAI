import React, { useState } from 'react';
import { CircleUserRound, User, Settings, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfileMenu() {
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const navigate = useNavigate();

    return (
        <div className="relative">
            <div
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className='flex items-center space-x-4 cursor-pointer hover:opacity-80 transition-opacity border-l border-gray-200 pl-4'
            >
                <div className="p-2.5 rounded-full shadow-sm" style={{ backgroundColor: 'var(--rose-50)', color: 'var(--rose-900)' }}>
                    <CircleUserRound size={26} strokeWidth={2} />
                </div>
            </div>

            {/* Dropdown del Perfil */}
            {showProfileMenu && (
                <div className="absolute top-14 right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all">
                    <div className="p-2">
                        <div 
                            onClick={() => {
                                setShowProfileMenu(false);
                                navigate('/profile');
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