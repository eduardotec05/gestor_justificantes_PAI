import React, { useState, useEffect } from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderStudent from '../../components/HeaderStudent';
import SidebarStudent from '../../components/SidebarStudent';
import { Bell, BellRing, Check, Clock, XCircle, Info } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import api from '../../api/axios';

export default function NotificationsView() {
    const location = useLocation();
    
    const roleFromState = location.state?.role;
    if (roleFromState) {
        localStorage.setItem('userRole', roleFromState);
    }
    const role = roleFromState || localStorage.getItem('userRole') || 'student';
    const isStudent = role === 'estudiante' || role === 'student'; // Permitimos ambos por precaucion

    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const getTimeAgo = (dateString) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffSecs = Math.floor(diffMs / 1000);
        const diffMins = Math.floor(diffSecs / 60);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffSecs < 60) return 'Hace un momento';
        if (diffMins < 60) return `Hace ${diffMins} min`;
        if (diffHours < 24) return `Hace ${diffHours} horas`;
        if (diffDays === 1) return 'Ayer';
        return `Hace ${diffDays} días`;
    };

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                if (isStudent) {
                    const response = await api.get('/solicitudes/me');
                    const procesadas = response.data.filter(s => s.estado !== 'pendiente');
                    
                    const notifs = procesadas.map(s => {
                        const lastState = s.historial_estados && s.historial_estados.length > 0 
                            ? s.historial_estados[s.historial_estados.length - 1] 
                            : null;
                        const dateObj = lastState ? lastState.fecha : s.fecha_inicio;
                        
                        return {
                            id: s.id,
                            title: `Respuesta de Coordinación`,
                            body: `Tu solicitud de justificante por '${s.motivo}' ha sido marcada como: ${s.estado.toUpperCase()}. ${lastState?.comentario ? `Comentario: ${lastState.comentario}` : ''}`,
                            time: getTimeAgo(dateObj),
                            dateForSort: new Date(dateObj),
                            type: s.estado === 'aprobado' ? 'success' : (s.estado === 'rechazado' ? 'error' : 'info'),
                            read: false // Tratamos todo como no leido para el demo
                        };
                    });
                    // Ordenar por más recientes primero
                    notifs.sort((a, b) => b.dateForSort - a.dateForSort);
                    setNotifications(notifs);

                } else {
                    const response = await api.get('/solicitudes/');
                    const pendientes = response.data.filter(s => s.estado === 'pendiente');
                    
                    const notifs = pendientes.map(s => {
                        return {
                            id: s.id,
                            title: "Nueva solicitud recibida",
                            body: `El alumno ${s.nombre_estudiante} ha enviado un justificante médico para su validación (Folio: ${s.folio}).`,
                            time: getTimeAgo(s.fecha_inicio),
                            dateForSort: new Date(s.fecha_inicio),
                            type: 'pending',
                            read: false
                        };
                    });
                    notifs.sort((a, b) => b.dateForSort - a.dateForSort);
                    setNotifications(notifs);
                }
            } catch (error) {
                console.error("Error obteniendo notificaciones:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchNotifications();
    }, [isStudent]);

    // Reemplazado por notificaciones dinámicas

    return (
        <div className="flex h-screen bg-gray-50 font-sans transition-colors duration-500 overflow-hidden">
            {/* SIDEBAR DYNAMIC */}
            {isStudent ? <SidebarStudent /> : <SidebarCoord />}

            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                {/* HEADER DYNAMIC */}
                {isStudent ? <HeaderStudent /> : <HeaderCoord />}

                {/* CONTENIDO PRINCIPAL */}
                <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                    <div className="max-w-4xl mx-auto">
                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight flex items-center gap-3">
                                    <BellRing size={32} className="text-[var(--rose-700)]" />
                                    Centro de Notificaciones
                                </h1>
                                <p className="text-gray-500 font-medium mt-2">Mantente al tanto de tus solicitudes y actualizaciones del sistema.</p>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                            <div className="divide-y divide-gray-100/50">
                                {notifications.map((notif) => (
                                    <div key={notif.id} className={`p-6 sm:p-8 flex gap-5 sm:gap-6 hover:bg-gray-50/50 transition-colors ${!notif.read ? 'bg-[var(--rose-50)]/30 border-l-4 border-[var(--rose-600)]' : 'border-l-4 border-transparent'}`}>
                                        <div className="flex-shrink-0 mt-1">
                                            {notif.type === 'success' ? (
                                                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                                                    <Check size={22} strokeWidth={2.5} />
                                                </div>
                                            ) : notif.type === 'error' ? (
                                                <div className="w-12 h-12 rounded-full bg-red-50 border border-red-100 text-red-600 flex items-center justify-center shadow-sm">
                                                    <XCircle size={22} strokeWidth={2.5} />
                                                </div>
                                            ) : notif.type === 'info' ? (
                                                <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                                                    <Info size={22} strokeWidth={2.5} />
                                                </div>
                                            ) : (
                                                <div className="w-12 h-12 rounded-full bg-orange-50 border border-orange-100 text-orange-500 flex items-center justify-center shadow-sm">
                                                    <Clock size={22} strokeWidth={2.5} />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-2">
                                                <h3 className={`text-lg font-extrabold tracking-tight ${!notif.read ? 'text-gray-900' : 'text-gray-700'}`}>{notif.title}</h3>
                                                <span className="text-xs font-bold uppercase tracking-widest text-[var(--rose-700)] bg-[var(--rose-50)] px-3 py-1.5 rounded-full whitespace-nowrap self-start">
                                                    {notif.time}
                                                </span>
                                            </div>
                                            <p className="text-gray-600 leading-relaxed font-medium">
                                                {notif.body}
                                            </p>
                                        </div>
                                        {!notif.read && (
                                            <div className="flex-shrink-0 flex items-center justify-center pl-2">
                                                <div className="w-3 h-3 rounded-full bg-[var(--rose-600)] shadow-md animate-pulse"></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                                
                                {notifications.length === 0 && (
                                    <div className="p-12 text-center text-gray-500">
                                        <Bell size={48} className="mx-auto text-gray-300 mb-4" />
                                        <h3 className="text-xl font-bold text-gray-700">No hay notificaciones</h3>
                                        <p className="mt-2">Todo está al día por aquí.</p>
                                    </div>
                                )}
                            </div>
                            
                            <div className="p-5 bg-gray-50/80 border-t border-gray-100 flex justify-center">
                                <button className="px-6 py-2.5 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl hover:bg-gray-100 hover:text-[var(--rose-700)] transition-colors shadow-sm">
                                    Marcar todas como leídas
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
