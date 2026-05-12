import React, { useState, useRef, useEffect } from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderStudent from '../../components/HeaderStudent';
import SidebarStudent from '../../components/SidebarStudent';
import { Mail, Hash, GraduationCap, Globe, CircleUserRound, Camera } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function UserProfileView() {
    const navigate = useNavigate();
    const location = useLocation();
    const fileInputRef = useRef(null);
    const [profileImage, setProfileImage] = useState(localStorage.getItem('profileImage') || null);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result;
                setProfileImage(base64String);
                localStorage.setItem('profileImage', base64String);
                window.dispatchEvent(new Event('profileImageChanged'));
            };
            reader.readAsDataURL(file);
        } else if (file) {
            alert('Por favor, selecciona un archivo de imagen válido.');
        }
    };


    // Determinar rol basado en el state de react-router (pasado por PerfilMenu) o localStorage
    const roleFromState = location.state?.role;
    if (roleFromState) {
        localStorage.setItem('userRole', roleFromState);
    }
    const role = roleFromState || localStorage.getItem('userRole') || 'student';
    const isStudent = role === 'student';

    // Datos simulados base
    const defaultData = isStudent ? {
        nombre: "Diego Josuan",
        apellidos: "Ornelas Durán",
        codigo: "220875518",
        carrera: "Licenciatura en Ingeniería en Computación",
        correo: "diego.ornelas7551@alumnos.udg.mx",
        zonaHoraria: "América/Mexico_City (GMT-6)",
        rol: "Estudiante"
    } : {
        nombre: "Miguel Ángel",
        apellidos: "Sanabria Valdéz",
        codigo: "218934567",
        carrera: "Ingeniería en Computación",
        correo: "miguel.sanabria1234@cualtos.udg.mx",
        zonaHoraria: "América/Mexico_City (GMT-6)",
        rol: "Coordinador"
    };

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(defaultData);

    useEffect(() => {
        setFormData(defaultData);
        setIsEditing(false);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isStudent]);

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
                                                onClick={() => fileInputRef.current?.click()}
                                                className="absolute bottom-0 right-0 bg-[var(--rose-700)] text-white p-2 rounded-full shadow-md hover:scale-110 transition-transform cursor-pointer border-2 border-white"
                                                title="Cambiar foto de perfil"
                                            >
                                                <Camera size={16} />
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
