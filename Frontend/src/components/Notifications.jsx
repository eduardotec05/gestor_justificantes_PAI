import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Notifications({ userRole = 'coord' }) {
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadNotifs, setUnreadNotifs] = useState(true);
    const navigate = useNavigate();

    const notificationsList = userRole === 'coord' 
        ? [
            {
                id: 1,
                title: "Nueva solicitud recibida",
                body: "El alumno Juan Pérez ha enviado un justificante médico.",
                time: "Hace 5 minutos"
            }
        ]
        : [
            {
                id: 1,
                title: "Respuesta de Coordinación",
                body: "Tu reporte de justificante ha sido actualizado y ha sido aprobado.",
                time: "Hace 2 horas"
            }
        ];

    return (
        <div className="relative">
            <button
                onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (!showNotifications) setUnreadNotifs(false);
                }}
                className='relative p-2.5 text-gray-400 hover:text-[var(--rose-700)] transition-colors rounded-full hover:bg-gray-50 mr-4 focus:outline-none group'
            >
                <Bell size={24} strokeWidth={1.8} className='group-hover:scale-110 transition-transform' />

                {/* Unread Indicator */}
                {unreadNotifs && (
                    <span className='absolute top-2 right-2 flex h-2.5 w-2.5'>
                        <span className='animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--rose-700)] opacity-75'></span>
                        <span className='relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--rose-700)] shadow-sm'></span>
                    </span>
                )}
            </button>

            {/* Panel de Notificaciones */}
            {showNotifications && (
                <div className="absolute top-12 right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 transform origin-top-right transition-all">
                    <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                        <h3 className="font-extrabold text-gray-800 tracking-tight">Notificaciones</h3>
                        {unreadNotifs && (
                            <span className="text-[10px] uppercase font-bold bg-[var(--rose-700)] text-white px-2 py-1 rounded-full shadow-sm">
                                {notificationsList.length} nueva{notificationsList.length !== 1 && 's'}
                            </span>
                        )}
                    </div>
                    <div className="max-h-[300px] overflow-y-auto divide-y divide-gray-50">
                        {notificationsList.map((notif) => (
                            <div key={notif.id} className={`p-4 cursor-pointer transition-colors relative border-l-4 ${unreadNotifs ? 'bg-[var(--rose-50)]/30 hover:bg-[var(--rose-50)] border-[var(--rose-700)]' : 'hover:bg-gray-50 opacity-80 border-transparent'}`}>
                                <p className={`text-sm font-bold mb-1 ${unreadNotifs ? 'text-gray-800' : 'text-gray-700'}`}>{notif.title}</p>
                                <p className="text-xs text-gray-500 font-medium leading-relaxed">
                                    {notif.body}
                                </p>
                                <p className="text-[10px] text-[var(--rose-700)] mt-2 font-extrabold uppercase tracking-wide">{notif.time}</p>
                            </div>
                        ))}
                    </div>
                    <div 
                        onClick={() => {
                            setShowNotifications(false);
                            const isCoord = window.location.pathname.includes('coord') || 
                                            window.location.pathname.includes('pending') || 
                                            window.location.pathname.includes('checked') || 
                                            window.location.pathname.includes('stats');
                            navigate('/notifications', { state: { role: isCoord ? 'coordinator' : 'student' } });
                        }}
                        className="p-3 border-t border-gray-100 text-center bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                        <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--rose-700)]">Ver todas</span>
                    </div>
                </div>
            )}
        </div>
    );
}
