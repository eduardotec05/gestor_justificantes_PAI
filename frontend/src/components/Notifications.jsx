/**
 * Notifications.jsx — Dropdown del header
 * 
 * - Solo muestra notificaciones NO LEÍDAS con conteo real
 * - Al abrir el panel se marcan como leídas automáticamente
 * - El badge desaparece cuando no hay no-leídas
 * - "Ver todas" navega a la vista completa
 */

import React, { useState } from 'react';
import { Bell, Check, Clock, XCircle, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../context/NotificationsContext';

const TYPE_ICON = {
    success: <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center flex-shrink-0"><Check size={15} strokeWidth={2.5} /></div>,
    error:   <div className="w-8 h-8 rounded-full bg-red-50 border border-red-100 text-red-500 flex items-center justify-center flex-shrink-0"><XCircle size={15} strokeWidth={2.5} /></div>,
    info:    <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 text-blue-500 flex items-center justify-center flex-shrink-0"><Info size={15} strokeWidth={2.5} /></div>,
    pending: <div className="w-8 h-8 rounded-full bg-orange-50 border border-orange-100 text-orange-400 flex items-center justify-center flex-shrink-0"><Clock size={15} strokeWidth={2.5} /></div>,
};

export default function Notifications() {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();

    // Solo las no leídas en el dropdown
    const unread = notifications.filter(n => !n.read);

    const handleOpen = () => {
        const next = !open;
        setOpen(next);
        // Al abrir, marcar todas las visibles como leídas
        if (next && unread.length > 0) {
            unread.forEach(n => markAsRead(n.id));
        }
    };

    const handleViewAll = () => {
        setOpen(false);
        const isCoord = window.location.pathname.includes('coord') ||
            window.location.pathname.includes('pending') ||
            window.location.pathname.includes('checked') ||
            window.location.pathname.includes('stats');
        navigate('/notifications', { state: { role: isCoord ? 'coordinator' : 'student' } });
    };

    return (
        <div className="relative">
            {/* Botón campana */}
            <button
                onClick={handleOpen}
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
                <div className="absolute top-12 right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50 origin-top-right">
                    {/* Header del panel */}
                    <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/60 flex items-center justify-between">
                        <h3 className="font-extrabold text-gray-800 text-sm tracking-tight">Notificaciones nuevas</h3>
                        {unreadCount > 0 && (
                            <span className="text-[10px] uppercase font-bold bg-[var(--rose-700)] text-white px-2 py-0.5 rounded-full">
                                {unreadCount} nueva{unreadCount !== 1 ? 's' : ''}
                            </span>
                        )}
                    </div>

                    {/* Lista */}
                    <div className="max-h-[280px] overflow-y-auto divide-y divide-gray-50">
                        {unread.length === 0 ? (
                            <div className="py-10 text-center text-gray-400">
                                <Bell size={32} className="mx-auto mb-2 opacity-30" />
                                <p className="text-sm font-semibold">Sin notificaciones nuevas</p>
                                <p className="text-xs mt-1">¡Estás al día!</p>
                            </div>
                        ) : (
                            unread.map(notif => (
                                <div
                                    key={notif.id}
                                    className="flex items-start gap-3 p-4 bg-[var(--rose-50)]/20 hover:bg-gray-50 transition-colors border-l-4 border-[var(--rose-600)] cursor-default"
                                >
                                    {TYPE_ICON[notif.type] || TYPE_ICON.info}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-gray-800 leading-snug mb-0.5 truncate">{notif.title}</p>
                                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{notif.body}</p>
                                        <p className="text-[10px] text-[var(--rose-700)] mt-1 font-bold uppercase tracking-wide">{notif.time}</p>
                                    </div>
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
