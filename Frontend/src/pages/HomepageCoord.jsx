import React, { useState } from 'react';
import { CircleCheckBig } from 'lucide-react';
import SidebarCoord from '../components/SidebarCoord';
import Notifications from '../components/Notifications';
import ProfileMenu from '../components/ProfileMenu';

const getGreeting = () => {
    const hora = new Date().getHours();
    if (hora < 12) return "Buenos días";
    if (hora < 18) return "Buenas tardes";
    return "Buenas noches";
}

const greetingEmoji = () => {
    const hora = new Date().getHours();
    if (hora < 12) return "☀️";
    if (hora < 18) return "🌤️";
    return "🌙";
}

export default function HomepageCoord() {
    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>

            {/* SIDEBAR */}
            <SidebarCoord />

            {/* MAIN CONTENT WRAPPER */}
            <div className="flex-1 flex flex-col relative z-10 w-full">

                {/* Decorative Background Blob behind the content */}
                <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full blur-3xl opacity-10 mix-blend-multiply pointer-events-none" style={{ backgroundColor: 'var(--rose-900)' }}></div>

                {/* TOP NAVBAR */}
                <div className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 sm:px-10 z-50 relative flex-shrink-0">
                    {/* Top Right Actions (Notifications & Profile) */}
                    <div className="flex items-center ml-auto">

                        {/* Notification Component */}
                        <Notifications />

                        {/* User Profile Component */}
                        <ProfileMenu />
                    </div>
                </div>

                {/* PAGE CONTENT */}
                <div className="flex-1 overflow-auto p-4 sm:p-8 z-10 space-y-6">
                    <div className="w-full max-w-5xl mx-auto space-y-6">
                        {/* Main Card inside Dashboard */}
                        <div className="bg-white rounded-3xl shadow-xl border border-white/40 p-10 md:p-16 flex flex-col items-center justify-center min-h-[450px] relative overflow-hidden">

                            <div className="absolute top-0 left-0 w-full h-2 bg-[var(--rose-700)]"></div>

                            <h2 className="text-3xl md:text-5xl font-extrabold mb-4 tracking-tight text-center" style={{ color: 'var(--rose-900)' }}>
                                {getGreeting()} {greetingEmoji()}
                            </h2>

                            <p className="text-gray-400 tracking-widest uppercase font-extrabold mb-12 text-center text-sm md:text-base">
                                Miguel Ángel Sanabria Valdéz
                            </p>

                            {/* Estado Vacío de Solicitudes Pendientes */}
                            <div className="w-full mt-8 bg-gradient-to-br from-gray-50 to-white rounded-3xl border border-dashed border-gray-300 p-12 flex flex-col items-center justify-center text-center group cursor-default transition-all duration-300 hover:border-[var(--rose-700)] hover:shadow-lg">
                                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-md mb-6 relative group-hover:scale-110 transition-transform duration-500">
                                    {/* Un aura sutil alrededor del icono */}
                                    <div className="absolute inset-0 bg-[var(--rose-700)] opacity-5 rounded-full"></div>
                                    <CircleCheckBig size={44} className="text-[var(--rose-700)] z-10 relative" strokeWidth={1.8} />
                                </div>
                                <h3 className="font-extrabold text-2xl text-gray-800 mb-3 tracking-tight">¡Todo al día!</h3>
                                <p className="text-base font-medium text-gray-500 max-w-md leading-relaxed">
                                    No tienes solicitudes pendientes. Las nuevas solicitudes aparecerán aquí para tu revisión.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}