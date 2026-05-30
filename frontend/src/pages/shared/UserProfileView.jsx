import React, { useState, useRef, useEffect } from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderStudent from '../../components/HeaderStudent';
import SidebarStudent from '../../components/SidebarStudent';
import { Mail, Hash, GraduationCap, Globe, CircleUserRound, Camera } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export default function UserProfileView() {
    const navigate = useNavigate();
    const { user, updateUser } = useAuth();
    const fileInputRef = useRef(null);
    const [uploading, setUploading] = useState(false);
    // La imagen viene directamente del usuario en contexto (persiste en el backend)
    const [profileImage, setProfileImage] = useState(user?.foto_perfil || null);

    // Sincronizar si el user cambia (ej. al refrescar el token)
    useEffect(() => {
        setProfileImage(user?.foto_perfil || null);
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
            // Actualizar el contexto global y el estado local
            updateUser({ foto_perfil: updatedUser.foto_perfil });
            setProfileImage(updatedUser.foto_perfil);
            // Notificar al header para que actualice el avatar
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

    // Datos del usuario autenticado
    const defaultData = {
        nombre: user?.nombre || '',
        apellidos: user?.apellidos || '',
        codigo: user?.codigo_estudiante || '',
        carrera: user?.carrera || 'No especificada',
        correo: user?.email || '',
        zonaHoraria: user?.zona_horaria || 'América/Mexico_City (GMT-6)',
        rol: user?.rol === 'estudiante' ? 'Estudiante' : (user?.rol === 'coordinador' ? 'Coordinador' : 'Admin')
    };

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(defaultData);

    useEffect(() => {
        if (user) {
            setFormData({
                nombre: user.nombre || '',
                apellidos: user.apellidos || '',
                codigo: user.codigo_estudiante || '',
                carrera: user.carrera || 'No especificada',
                correo: user.email || '',
                zonaHoraria: user.zona_horaria || 'América/Mexico_City (GMT-6)',
                rol: user.rol === 'estudiante' ? 'Estudiante' : (user.rol === 'coordinador' ? 'Coordinador' : 'Admin')
            });
        }
        setIsEditing(false);
    }, [user]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        setIsEditing(false);
        // Aquí podrías agregar lógica para actualizar el contexto global o el backend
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
                                                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" strokeOpacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10" /></svg>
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
                                        <div className="mb-2 text-center sm:text-left flex flex-col items-center sm:items-start gap-2">
                                            {isEditing ? (
                                                <div className="flex flex-col sm:flex-row gap-2">
                                                    <input type="text" name="nombre" value={formData.nombre} onChange={handleInputChange} className="font-extrabold text-gray-800 text-2xl border-b-2 border-[var(--rose-300)] focus:border-[var(--rose-600)] outline-none bg-transparent w-full sm:w-auto text-center sm:text-left" placeholder="Nombre" />
                                                    <input type="text" name="apellidos" value={formData.apellidos} onChange={handleInputChange} className="font-extrabold text-gray-800 text-2xl border-b-2 border-[var(--rose-300)] focus:border-[var(--rose-600)] outline-none bg-transparent w-full sm:w-auto text-center sm:text-left" placeholder="Apellidos" />
                                                </div>
                                            ) : (
                                                <h2 className="text-3xl font-extrabold text-gray-800 tracking-tight">{formData.nombre} {formData.apellidos}</h2>
                                            )}
                                            <p className="text-[var(--rose-700)] font-bold tracking-wide uppercase text-sm">{formData.rol}</p>
                                        </div>
                                    </div>
                                    {isEditing ? (
                                        <div className="flex flex-col sm:flex-row gap-2 self-center sm:self-auto">
                                            <button 
                                                onClick={() => { setIsEditing(false); setFormData(defaultData); }} 
                                                className="px-6 py-2.5 bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-sm"
                                            >
                                                Cancelar
                                            </button>
                                            <button 
                                                onClick={handleSave} 
                                                className="px-6 py-2.5 bg-[var(--rose-700)] border border-[var(--rose-700)] text-white font-bold rounded-xl hover:bg-[var(--rose-800)] transition-colors shadow-sm"
                                            >
                                                Guardar Cambios
                                            </button>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => setIsEditing(true)}
                                            className="px-6 py-2.5 bg-gray-50 border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-100 transition-colors shadow-sm self-center sm:self-auto"
                                        >
                                            Editar Perfil
                                        </button>
                                    )}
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
                                        <div className="w-full mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Código de Usuario</p>
                                            {isEditing ? (
                                                <input type="text" name="codigo" value={formData.codigo} onChange={handleInputChange} className="text-lg font-bold text-gray-800 w-full border-b-2 border-gray-300 focus:border-[var(--rose-600)] outline-none bg-transparent" />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-800">{formData.codigo}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Correo Electrónico */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform flex-shrink-0">
                                            <Mail size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="flex-1 min-w-0 mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Correo Electrónico</p>
                                            {isEditing ? (
                                                <input type="email" name="correo" value={formData.correo} onChange={handleInputChange} className="text-lg font-bold text-gray-800 w-full border-b-2 border-gray-300 focus:border-[var(--rose-600)] outline-none bg-transparent" />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-800 break-all" title={formData.correo}>{formData.correo}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Carrera */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform">
                                            <GraduationCap size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="w-full mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Carrera / Programa</p>
                                            {isEditing ? (
                                                <input type="text" name="carrera" value={formData.carrera} onChange={handleInputChange} className="text-lg font-bold text-gray-800 w-full border-b-2 border-gray-300 focus:border-[var(--rose-600)] outline-none bg-transparent" />
                                            ) : (
                                                <p className="text-lg font-bold text-gray-800">{formData.carrera}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Zona Horaria */}
                                    <div className="bg-gray-50/50 p-6 rounded-2xl border border-gray-100 flex items-start space-x-4 hover:border-[var(--rose-700)] transition-colors group">
                                        <div className="p-3 bg-white rounded-xl shadow-sm text-gray-500 group-hover:scale-110 transition-transform">
                                            <Globe size={24} className="text-[var(--rose-700)]" />
                                        </div>
                                        <div className="w-full mt-1">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Zona Horaria</p>
                                            {isEditing ? (
                                                <select name="zonaHoraria" value={formData.zonaHoraria} onChange={handleInputChange} className="text-lg font-bold text-gray-800 w-full border-b-2 border-gray-300 focus:border-[var(--rose-600)] outline-none bg-transparent">
                                                    <option value="América/Mexico_City (GMT-6)">América/Mexico_City (GMT-6)</option>
                                                    <option value="América/Bogota (GMT-5)">América/Bogota (GMT-5)</option>
                                                    <option value="América/Argentina/Buenos_Aires (GMT-3)">América/Argentina/Buenos_Aires (GMT-3)</option>
                                                </select>
                                            ) : (
                                                <p className="text-lg font-bold text-gray-800">{formData.zonaHoraria}</p>
                                            )}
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
