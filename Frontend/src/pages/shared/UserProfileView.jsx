import React from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import { Mail, Hash, GraduationCap, Globe, CircleUserRound, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function UserProfileView() {
    const navigate = useNavigate();
    // Datos simulados (mock data)
    const userData = {
        nombre: "Miguel Ángel",
        apellidos: "Sanabria Valdéz",
        codigo: "218934567",
        carrera: "Ingeniería en Computación",
        correo: "miguel.sanabria1234@cualtos.udg.mx",
        zonaHoraria: "América/Mexico_City (GMT-6)",
        rol: "Coordinador"
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans transition-colors duration-500 overflow-hidden">
            {/* SIDEBAR */}
            <SidebarCoord />

            {/* MAIN CONTENT WRAPPER */}
            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                {/* HEADER */}
                <HeaderCoord />

                {/* PAGE CONTENT */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                    <div className="max-w-4xl mx-auto">
                        {/* Título */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Perfil de Usuario</h1>
                        </div>

                        {/* Tarjeta Principal de Perfil */}
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="p-8 sm:p-12 relative">
                                {/* Zona de Foto y Nombre */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-10 relative z-10 gap-6">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-6">
                                        <div className="relative group inline-block flex-shrink-0">
                                            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-gray-50 bg-gray-50 shadow-sm flex items-center justify-center overflow-hidden">
                                                <CircleUserRound size={72} className="text-gray-400" strokeWidth={1.5} />
                                            </div>
                                            <button className="absolute bottom-0 right-0 bg-[var(--rose-700)] text-white p-2 rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer border-2 border-white">
                                                <Camera size={16} />
                                            </button>
                                        </div>
                                        <div className="mb-2 text-center sm:text-left">
                                            <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">{userData.nombre} {userData.apellidos}</h2>
                                            <p className="text-[var(--rose-700)] font-bold tracking-wide uppercase text-sm mt-1">{userData.rol}</p>
                                        </div>
                                    </div>
                                    <button className="px-6 py-2.5 bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-sm self-center sm:self-auto">
                                        Editar Perfil
                                    </button>
                                </div>

                                {/* Divider */}
                                <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-10"></div>

                                {/* Grid de Detalles */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Código */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform">
                                            <Hash size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Código de Usuario</p>
                                            <p className="text-lg font-bold text-gray-800">{userData.codigo}</p>
                                        </div>
                                    </div>

                                    {/* Correo Electrónico */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform flex-shrink-0">
                                            <Mail size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Correo Electrónico</p>
                                            <p className="text-lg font-bold text-gray-800 break-all" title={userData.correo}>{userData.correo}</p>
                                        </div>
                                    </div>

                                    {/* Carrera */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform">
                                            <GraduationCap size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Carrera / Programa</p>
                                            <p className="text-lg font-bold text-gray-800">{userData.carrera}</p>
                                        </div>
                                    </div>

                                    {/* Zona Horaria */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform">
                                            <Globe size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Zona Horaria</p>
                                            <p className="text-lg font-bold text-gray-800">{userData.zonaHoraria}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
