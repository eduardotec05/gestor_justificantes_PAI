import React from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderStudent from '../../components/HeaderStudent';
import SidebarStudent from '../../components/SidebarStudent';
import { Bell, BellRing, Check, Clock } from 'lucide-react';
import { useLocation } from 'react-router-dom';

export default function NotificationsView() {
    const location = useLocation();
    
    const roleFromState = location.state?.role;
    if (roleFromState) {
        localStorage.setItem('userRole', roleFromState);
    }
    const role = roleFromState || localStorage.getItem('userRole') || 'student';
    const isStudent = role === 'student';

    const notificationsList = isStudent ? [
        {
            id: 1,
            title: "Respuesta de Coordinación",
            body: "Tu reporte de justificante por motivos de salud ha sido aprobado.",
            time: "Hace 2 horas",
            type: "success",
            read: false
        },
        {
            id: 2,
            title: "Recordatorio",
            body: "Asegúrate de subir el comprobante original en tu próxima solicitud como se detalla en el reglamento.",
            time: "Ayer",
            type: "info",
            read: true
        }
    ] : [
        {
            id: 1,
            title: "Nueva solicitud recibida",
            body: "El alumno Juan Pérez ha enviado un justificante médico para su validación.",
            time: "Hace 5 minutos",
            type: "pending",
            read: false
        },
        {
            id: 2,
            title: "Justificante actualizado",
            body: "Has aprobado exitosamente el justificante de la alumna María Garcia.",
            time: "Hace 3 horas",
            type: "success",
            read: true
        }
    ];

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
                                {notificationsList.map((notif) => (
                                    <div key={notif.id} className={`p-6 sm:p-8 flex gap-5 sm:gap-6 hover:bg-gray-50/50 transition-colors ${!notif.read ? 'bg-[var(--rose-50)]/30 border-l-4 border-[var(--rose-600)]' : 'border-l-4 border-transparent'}`}>
                                        <div className="flex-shrink-0 mt-1">
                                            {notif.type === 'success' ? (
                                                <div className="w-12 h-12 rounded-full bg-green-50 border border-green-100 text-green-600 flex items-center justify-center shadow-sm">
                                                    <Check size={22} strokeWidth={2.5} />
                                                </div>
                                            ) : notif.type === 'info' ? (
                                                <div className="w-12 h-12 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shadow-sm">
                                                    <Bell size={22} strokeWidth={2.5} />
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
