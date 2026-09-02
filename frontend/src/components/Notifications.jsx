/**
 * Notifications.jsx — Dropdown del header
 * 
 * - Muestra las notificaciones recientes con distinción clara entre leídas y no leídas.
 * - Al hacer clic en una notificación, la marca como leída y navega a su sección.
 * - Botón para marcar todas como leídas.
 * - Cierre automático al hacer clic fuera del panel.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Bell, Check, Clock, XCircle, Info, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationsContext';
import { useAuth } from '../context/AuthContext';

const TYPE_ICON = {
    success: <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><Check size={15} strokeWidth={2.5} /></div>,
    error:   <div className="w-8 h-8 rounded-full bg-red-50 border border-red-100 text-red-500 flex items-center justify-center flex-shrink-0"><XCircle size={15} strokeWidth={2.5} /></div>,
    info:    <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 text-blue-500 flex items-center justify-center flex-shrink-0"><Info size={15} strokeWidth={2.5} /></div>,
    pending: <div className="w-8 h-8 rounded-full bg-orange-50 border border-orange-100 text-orange-500 flex items-center justify-center flex-shrink-0"><Clock size={15} strokeWidth={2.5} /></div>,
};

export default function Notifications() {
    const [open, setOpen] = useState(false);
    const containerRef = useRef(null);
    const navigate = useNavigate();
    const { user } = useAuth();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

    // Cerrar al hacer clic fuera del dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setOpen(false);
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [open]);

    const handleNotificationClick = (notif) => {
        if (!notif.read) {
            markAsRead(notif.id);
        }
        setOpen(false);
        if (notif.targetUrl) {
            navigate(notif.targetUrl);
        }
    };

    const handleViewAll = () => {
        setOpen(false);
        const role = user?.rol === 'estudiante' ? 'student' : 'coordinator';
        navigate('/notifications', { state: { role } });
    };

    // Tomar las 8 notificaciones más recientes
    const displayNotifications = notifications.slice(0, 8);

    return (
        <div className="relative" ref={containerRef}>
            {/* Botón campana */}
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2.5 text-gray-400 hover:text-[var(--rose-700)] transition-colors rounded-full hover:bg-gray-50 mr-4 focus:outline-none group"
                aria-label="Notificaciones"
            >
                <Bell size={24} strokeWidth={1.8} className="group-hover:scale-110 transition-transform" />

                {/* Badge con conteo — solo si hay no leídas */}
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[var(--rose-700)] text-white text-[10px] font-extrabold shadow-md leading-none">
                        {unreadCount > 9 ? '9+' : unreadCount}
                        <span className="absolute inline-flex h-full w-full rounded-full bg-[var(--rose-700)] opacity-40 animate-ping" />
                    </span>
                )}
            </button>

            {/* Panel dropdown */}
            {open && (
                <div className="fixed sm:absolute top-20 sm:top-12 left-3 right-3 sm:left-auto sm:right-0 mt-0 sm:mt-2 w-auto sm:w-96 max-w-lg sm:max-w-none mx-auto sm:mx-0 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 origin-top sm:origin-top-right animate-fade-in-up">
                    {/* Header del panel */}
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/80 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <h3 className="font-extrabold text-gray-800 text-sm tracking-tight">Notificaciones</h3>
                            {unreadCount > 0 && (
                                <span className="text-[10px] uppercase font-bold bg-[var(--rose-700)] text-white px-2 py-0.5 rounded-full">
                                    {unreadCount} nueva{unreadCount !== 1 ? 's' : ''}
                                </span>
                            )}
                        </div>
                        {unreadCount > 0 && (
                            <button
                                onClick={markAllAsRead}
                                className="text-xs text-[var(--rose-700)] hover:text-[var(--rose-800)] font-bold flex items-center gap-1 hover:underline transition-all"
                                title="Marcar todas como leídas"
                            >
                                <CheckCheck size={14} />
                                Marcar leídas
                            </button>
                        )}
                    </div>

                    {/* Lista de notificaciones */}
                    <div className="max-h-[360px] overflow-y-auto divide-y divide-gray-50">
                        {displayNotifications.length === 0 ? (
                            <div className="py-12 text-center text-gray-400">
                                <Bell size={32} className="mx-auto mb-2 opacity-30" />
                                <p className="text-sm font-semibold">Sin notificaciones</p>
                                <p className="text-xs mt-1">¡Estás al día!</p>
                            </div>
                        ) : (
                            displayNotifications.map(notif => (
                                <div
                                    key={notif.id}
                                    onClick={() => handleNotificationClick(notif)}
                                    className={`flex items-start gap-3 p-4 transition-colors cursor-pointer relative ${
                                        !notif.read
                                            ? 'bg-rose-50/40 hover:bg-rose-50/70 border-l-4 border-[var(--rose-600)]'
                                            : 'bg-white hover:bg-gray-50 border-l-4 border-transparent'
                                    }`}
                                >
                                    {TYPE_ICON[notif.type] || TYPE_ICON.info}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-1 mb-0.5">
                                            <p className={`text-xs font-bold leading-snug truncate ${!notif.read ? 'text-gray-900' : 'text-gray-600'}`}>
                                                {notif.title}
                                            </p>
                                            <span className="text-[10px] text-gray-400 font-medium whitespace-nowrap">
                                                {notif.time}
                                            </span>
                                        </div>
                                        <p className={`text-xs leading-relaxed line-clamp-2 ${!notif.read ? 'text-gray-700 font-medium' : 'text-gray-500'}`}>
                                            {notif.body}
                                        </p>
                                    </div>
                                    {!notif.read && (
                                        <div className="w-2 h-2 rounded-full bg-[var(--rose-600)] shrink-0 self-center"></div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Pie */}
                    <div
                        onClick={handleViewAll}
                        className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-center cursor-pointer hover:bg-gray-100 transition-colors"
                    >
                        <span className="text-xs font-extrabold uppercase tracking-widest text-[var(--rose-700)]">
                            Ver historial completo →
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
}
