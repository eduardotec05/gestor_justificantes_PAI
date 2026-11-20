import React, { useState, useRef, useEffect } from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderStudent from '../../components/HeaderStudent';
import SidebarStudent from '../../components/SidebarStudent';
import { Mail, Hash, GraduationCap, Globe, CircleUserRound, Camera, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api, { resolveAssetUrl } from '../../api/axios';

export default function UserProfileView() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    const [profileImage, setProfileImage] = useState(user?.foto_perfil ? resolveAssetUrl(user.foto_perfil) : null);

    // Sincronizar si el user cambia (ej. al refrescar el token)
    useEffect(() => {
        setProfileImage(user?.foto_perfil ? resolveAssetUrl(user.foto_perfil) : null);
    }, [user?.foto_perfil]);

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('Por favor, selecciona un archivo de imagen válido.');
            return;
        }
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', file);
            const response = await api.post('/auth/upload-avatar', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const updatedUser = response.data;
            updateUser({ foto_perfil: updatedUser.foto_perfil });
            setProfileImage(resolveAssetUrl(updatedUser.foto_perfil));
            window.dispatchEvent(new CustomEvent('profileImageChanged', {
                detail: { url: updatedUser.foto_perfil }
            }));
        } catch (err) {
            console.error('Error al subir la foto:', err);
            alert('No se pudo subir la imagen. Intenta de nuevo.');
        } finally {
            setUploading(false);
        }
    };

    const isStudent = user?.rol === 'estudiante';

    const profileData = {
        nombre: user?.nombre || '',
        apellidos: user?.apellidos || '',
        codigo: user?.codigo_estudiante || '',
        carrera: user?.carrera || 'No especificada',
        correo: user?.email || '',
        zonaHoraria: user?.zona_horaria || 'América/Mexico_City (GMT-6)',
        rol: user?.rol === 'estudiante' ? 'Estudiante' : (user?.rol === 'coordinador' ? 'Coordinador' : 'Admin')
    };

    return (
        <div className="flex h-screen bg-gray-50 font-sans transition-colors duration-500 overflow-hidden">
            {/* SIDEBAR */}
            {isStudent ? <SidebarStudent /> : <SidebarCoord />}

            {/* MAIN CONTENT WRAPPER */}
            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                {/* HEADER */}
                {isStudent ? <HeaderStudent /> : <HeaderCoord />}

                {/* PAGE CONTENT */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                    <div className="max-w-4xl mx-auto">
                        {/* Título y Volver */}
                        <div className="mb-8 flex items-center gap-4 animate-fade-in-up">
                            <button 
                                onClick={() => navigate(isStudent ? '/home-student' : '/home-coord')}
                                className="p-2 rounded-full text-gray-500 hover:text-[var(--rose-700)] hover:bg-rose-50 transition-colors bg-white border border-gray-200 shadow-sm"
                                title="Volver a Inicio"
                            >
                                <ArrowLeft size={24} strokeWidth={2.5} />
                            </button>
                            <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Perfil de usuario</h1>
                        </div>

                        {/* Tarjeta Principal de Perfil */}
                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden animate-fade-in-up delay-100">
                            <div className="p-8 sm:p-12 relative">

                                {/* Zona de Foto y Nombre */}
                                <div className="flex flex-col sm:flex-row sm:items-center gap-6 mb-10 relative z-10">

                                    {/* Avatar con botón de cambio de foto */}
                                    <div className="relative group inline-block flex-shrink-0">
                                        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-gray-50 bg-gray-50 shadow-sm flex items-center justify-center overflow-hidden">
                                            {profileImage ? (
                                                <img src={profileImage} alt="Perfil del Usuario" className="w-full h-full object-cover" />
                                            ) : (
                                                <CircleUserRound size={72} className="text-gray-400" strokeWidth={1.5} />
                                            )}
                                        </div>
                                        <button
                                            onClick={() => !uploading && fileInputRef.current?.click()}
                                            className={`absolute bottom-0 right-0 text-white p-2 rounded-full shadow-md border-2 border-white transition-all ${uploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-[var(--rose-700)] hover:scale-110 cursor-pointer'}`}
                                            title={uploading ? 'Subiendo...' : 'Cambiar foto de perfil'}
                                            disabled={uploading}
                                        >
                                            {uploading ? (
                                                <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                    <circle cx="12" cy="12" r="10" strokeOpacity="0.25" />
                                                    <path d="M12 2a10 10 0 0 1 10 10" />
                                                </svg>
                                            ) : (
                                                <Camera size={16} />
                                            )}
                                        </button>
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            onChange={handleImageChange}
                                            accept="image/*"
                                            className="hidden"
                                        />
                                    </div>

                                    {/* Nombre y Rol */}
                                    <div className="text-center sm:text-left flex flex-col items-center sm:items-start gap-2">
                                        <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">
                                            {profileData.nombre} {profileData.apellidos}
                                        </h2>
                                        <p className="text-[var(--rose-700)] font-bold tracking-wide uppercase text-sm">{profileData.rol}</p>
                                    </div>
                                </div>

                                {/* Divider */}
                                <div className="h-px w-full bg-gradient-to-r from-transparent via-gray-200 to-transparent mb-10"></div>

                                {/* Grid de Detalles (solo lectura) */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    {/* Código */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                                            <Hash size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="w-full mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Código de usuario</p>
                                            <p className="text-lg font-bold text-gray-800">{profileData.codigo || '—'}</p>
                                        </div>
                                    </div>

                                    {/* Correo Electrónico */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform flex-shrink-0">
                                            <Mail size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="flex-1 min-w-0 mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Correo electrónico</p>
                                            <p className="text-lg font-bold text-gray-800 break-all" title={profileData.correo}>{profileData.correo || '—'}</p>
                                        </div>
                                    </div>

                                    {/* Carrera */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                                            <GraduationCap size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="w-full mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Carrera / Programa</p>
                                            <p className="text-lg font-bold text-gray-800">{profileData.carrera}</p>
                                        </div>
                                    </div>

                                    {/* Zona Horaria */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm group-hover:scale-110 transition-transform">
                                            <Globe size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="w-full mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Zona horaria</p>
                                            <p className="text-lg font-bold text-gray-800">{profileData.zonaHoraria}</p>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
