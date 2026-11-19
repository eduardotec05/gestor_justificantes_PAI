/**
 * NotificationsView.jsx — Vista completa de notificaciones
 * 
 * Muestra TODAS las notificaciones (leídas y no leídas).
 * Las no leídas tienen borde lateral, fondo tenue y punto animado.
 * Las leídas se muestran en tono gris con badge "Leída".
 * Botón "Marcar todas como leídas" funcional.
 */

import React from 'react';
import HeaderCoord from '../../components/HeaderCoord';
import SidebarCoord from '../../components/SidebarCoord';
import HeaderStudent from '../../components/HeaderStudent';
import SidebarStudent from '../../components/SidebarStudent';
import { Bell, BellRing, Check, Clock, XCircle, Info, CheckCheck, ArrowLeft } from 'lucide-react';
import { useNotifications } from '../../context/NotificationsContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

// ─── Icono por tipo de notificación ──────────────────────────────────────────

function TypeIcon({ type, read }) {
    const base = "w-12 h-12 rounded-full flex items-center justify-center shadow-sm border transition-all";
    const dim = read ? "opacity-50" : "";

    if (type === 'success')
        return <div className={`${base} bg-emerald-50 border-emerald-100 text-emerald-600 ${dim}`}><Check size={22} strokeWidth={2.5} /></div>;
    if (type === 'error')
        return <div className={`${base} bg-red-50 border-red-100 text-red-500 ${dim}`}><XCircle size={22} strokeWidth={2.5} /></div>;
    if (type === 'pending')
        return <div className={`${base} bg-orange-50 border-orange-100 text-orange-500 ${dim}`}><Clock size={22} strokeWidth={2.5} /></div>;
    return <div className={`${base} bg-blue-50 border-blue-100 text-blue-500 ${dim}`}><Info size={22} strokeWidth={2.5} /></div>;
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function NotificationsView() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { notifications, unreadCount, markAsRead, markAllAsRead, loading } = useNotifications();

    // Derivar layout del rol real del usuario autenticado
    // admin comparte el layout de coordinador
    const rol = user?.rol || 'estudiante';
    const isStudent = rol === 'estudiante';
    const isCoordOrAdmin = rol === 'coordinador' || rol === 'admin';

    const unread = notifications.filter(n => !n.read);
    const read   = notifications.filter(n =>  n.read);

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
            {isStudent ? <SidebarStudent /> : <SidebarCoord />}

            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                {isStudent ? <HeaderStudent /> : <HeaderCoord />}

                <div className="flex-1 overflow-y-auto p-6 sm:p-8">
                    <div className="max-w-4xl mx-auto">

                        {/* Título y acciones */}
                        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-fade-in-up">
                            <div className="flex items-start gap-4">
                                <button 
                                    onClick={() => navigate(isStudent ? '/home-student' : '/home-coord')}
                                    className="mt-1 p-2 rounded-full text-gray-500 hover:text-[var(--rose-700)] hover:bg-rose-50 transition-colors bg-white border border-gray-200 shadow-sm flex-shrink-0"
                                    title="Volver a Inicio"
                                >
                                    <ArrowLeft size={24} strokeWidth={2.5} />
                                </button>
                                <div>
                                    <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight flex items-center gap-3">
                                        <BellRing size={32} className="text-[var(--rose-700)]" />
                                        Centro de notificaciones
                                    </h1>
                                    <p className="text-gray-500 font-medium mt-2">
                                        {unreadCount > 0
                                            ? <span>Tienes <span className="text-[var(--rose-700)] font-bold">{unreadCount}</span> notificación{unreadCount !== 1 ? 'es' : ''} sin leer.</span>
                                            : 'Todas las notificaciones han sido leídas.'}
                                    </p>
                                </div>
                            </div>
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllAsRead}
                                    className="flex items-center gap-2 px-5 py-2.5 bg-[var(--rose-700)] text-white font-bold rounded-xl hover:bg-[var(--rose-800)] transition-colors shadow-md self-start sm:self-auto whitespace-nowrap"
                                >
                                    <CheckCheck size={17} />
                                    Marcar todas como leídas
                                </button>
                            )}
                        </div>

                        {/* Estado de carga */}
                        {loading && (
                            <div className="py-16 text-center text-gray-400">
                                <div className="w-10 h-10 border-4 border-gray-200 border-t-[var(--rose-600)] rounded-full animate-spin mx-auto mb-4" />
                                <p className="font-semibold">Cargando notificaciones…</p>
                            </div>
                        )}

                        {/* Sin notificaciones */}
                        {!loading && notifications.length === 0 && (
                            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-16 text-center">
                                <Bell size={52} className="mx-auto text-gray-200 mb-4" />
                                <h3 className="text-xl font-bold text-gray-600">Sin notificaciones</h3>
                                <p className="text-gray-400 mt-2">Todo está al día por aquí.</p>
                            </div>
                        )}

                        {/* ── Sección: NO LEÍDAS ─────────────────────────────────────────── */}
                        {!loading && unread.length > 0 && (
                            <div className="mb-6">
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--rose-700)]">Sin leer</span>
                                    <span className="bg-[var(--rose-700)] text-white text-[10px] font-bold px-2 py-0.5 rounded-full">{unread.length}</span>
                                </div>
                                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden divide-y divide-gray-100/60">
                                    {unread.map(notif => (
                                        <div
                                            key={notif.id}
                                            className="flex gap-5 p-6 sm:p-7 bg-[var(--rose-50)]/30 hover:bg-[var(--rose-50)]/60 transition-colors border-l-4 border-[var(--rose-600)] cursor-pointer"
                                            onClick={() => markAsRead(notif.id)}
                                            title="Clic para marcar como leída"
                                        >
                                            <div className="flex-shrink-0 mt-0.5">
                                                <TypeIcon type={notif.type} read={false} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-1.5">
                                                    <h3 className="text-base font-extrabold text-gray-900 tracking-tight">{notif.title}</h3>
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--rose-700)] bg-[var(--rose-50)] px-3 py-1 rounded-full whitespace-nowrap self-start">
                                                        {notif.time}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-600 leading-relaxed font-medium">{notif.body}</p>
                                            </div>
                                            {/* Punto pulsante de no leída */}
                                            <div className="flex-shrink-0 flex items-center justify-center pl-1">
                                                <span className="relative flex h-3 w-3">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--rose-600)] opacity-60" />
                                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--rose-600)]" />
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <p className="text-[11px] text-gray-400 mt-2 text-right font-medium">Haz clic en una notificación para marcarla como leída</p>
                            </div>
                        )}

                        {/* ── Sección: LEÍDAS ────────────────────────────────────────────── */}
                        {!loading && read.length > 0 && (
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <span className="text-xs font-extrabold uppercase tracking-widest text-gray-400">Historial leído</span>
                                    <span className="bg-gray-200 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full">{read.length}</span>
                                </div>
                                <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
                                    {read.map(notif => (
                                        <div
                                            key={notif.id}
                                            className="flex gap-5 p-6 sm:p-7 hover:bg-gray-50/50 transition-colors border-l-4 border-transparent"
                                        >
                                            <div className="flex-shrink-0 mt-0.5">
                                                <TypeIcon type={notif.type} read={true} />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-1.5">
                                                    <div className="flex items-center gap-2">
                                                        <h3 className="text-base font-bold text-gray-500 tracking-tight">{notif.title}</h3>
                                                        {/* Badge "Leída" */}
                                                        <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                                                            <Check size={10} strokeWidth={3} />
                                                            Leída
                                                        </span>
                                                    </div>
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 bg-gray-50 px-3 py-1 rounded-full whitespace-nowrap self-start">
                                                        {notif.time}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-400 leading-relaxed">{notif.body}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </div>
    );
}
