/**
 * NotificationsContext
 * 
 * Fuente de verdad centralizada para todas las notificaciones.
 * - Carga notificaciones reales desde la API
 * - Persiste en localStorage qué IDs ya han sido leídas (por usuario)
 * - Expone: notifications, unreadCount, markAsRead, markAllAsRead, refresh
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const NotificationsContext = createContext(null);

// ─── Helpers de tiempo ────────────────────────────────────────────────────────

function getTimeAgo(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSecs < 60) return 'Hace un momento';
    if (diffMins < 60) return `Hace ${diffMins} min`;
    if (diffHours < 24) return `Hace ${diffHours} h`;
    if (diffDays === 1) return 'Ayer';
    return `Hace ${diffDays} días`;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export const NotificationsProvider = ({ children }) => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(false);

    // Clave única de localStorage por usuario
    const readKey = user ? `readNotifs_${user.id || user.codigo_estudiante}` : null;

    // Cargar IDs leídas del localStorage
    const getReadIds = useCallback(() => {
        if (!readKey) return new Set();
        try {
            return new Set(JSON.parse(localStorage.getItem(readKey) || '[]'));
        } catch {
            return new Set();
        }
    }, [readKey]);

    // Guardar IDs leídas en localStorage
    const saveReadIds = useCallback((ids) => {
        if (!readKey) return;
        localStorage.setItem(readKey, JSON.stringify([...ids]));
    }, [readKey]);

    // ─── Fetch desde API ──────────────────────────────────────────────────────

    const fetchNotifications = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const readIds = getReadIds();
            const rol = user.rol; // 'estudiante' | 'coordinador' | 'admin'
            let notifs = [];

            if (rol === 'estudiante') {
                // Estudiante: ve el resultado de sus solicitudes procesadas
                const response = await api.get('/solicitudes/me');
                const procesadas = response.data.filter(s => s.estado !== 'pendiente');
                notifs = procesadas.map(s => {
                    const lastState = s.historial_estados?.length > 0
                        ? s.historial_estados[s.historial_estados.length - 1]
                        : null;
                    const dateStr = lastState ? lastState.fecha : s.fecha_inicio;
                    const cleanMotivo = (s.motivo || '').replace('_', ' ');
                    return {
                        id: `sol_${s.id}`,
                        title: 'Respuesta de Coordinación',
                        body: `Tu solicitud por "${cleanMotivo}" fue marcada como: ${s.estado.toUpperCase()}.${lastState?.comentario ? ` Comentario: ${lastState.comentario}` : ''}`,
                        time: getTimeAgo(dateStr),
                        dateForSort: new Date(dateStr),
                        type: s.estado === 'aprobado' ? 'success' : s.estado === 'rechazado' ? 'error' : 'info',
                        read: readIds.has(`sol_${s.id}`),
                        solicitudId: s.id,
                        targetUrl: '/my-requests',
                    };
                });

            } else if (rol === 'coordinador') {
                // Coordinador: ve las solicitudes pendientes de sus alumnos
                const response = await api.get('/solicitudes/');
                const pendientes = response.data.filter(s => s.estado === 'pendiente');
                notifs = pendientes.map(s => {
                    const cleanMotivo = (s.motivo || '').replace('_', ' ');
                    return {
                        id: `sol_${s.id}`,
                        title: 'Nueva solicitud recibida',
                        body: `${s.nombre_estudiante} envió un justificante por "${cleanMotivo}" (Folio: ${s.folio}).`,
                        time: getTimeAgo(s.fecha_inicio),
                        dateForSort: new Date(s.fecha_inicio),
                        type: 'pending',
                        read: readIds.has(`sol_${s.id}`),
                        solicitudId: s.id,
                        targetUrl: '/pending-requests',
                    };
                });

            } else if (rol === 'admin') {
                // Admin: ve TODAS las solicitudes pendientes del sistema
                const response = await api.get('/solicitudes/');
                const pendientes = response.data.filter(s => s.estado === 'pendiente');
                notifs = pendientes.map(s => {
                    const cleanMotivo = (s.motivo || '').replace('_', ' ');
                    return {
                        id: `sol_${s.id}`,
                        title: 'Solicitud pendiente de revisión',
                        body: `${s.nombre_estudiante} envió un justificante por "${cleanMotivo}" (Folio: ${s.folio}). Pendiente de atención.`,
                        time: getTimeAgo(s.fecha_inicio),
                        dateForSort: new Date(s.fecha_inicio),
                        type: 'pending',
                        read: readIds.has(`sol_${s.id}`),
                        solicitudId: s.id,
                        targetUrl: '/pending-requests',
                    };
                });
            }

            notifs.sort((a, b) => b.dateForSort - a.dateForSort);
            setNotifications(notifs);
        } catch (err) {
            console.error('Error cargando notificaciones:', err);
        } finally {
            setLoading(false);
        }
    }, [user, getReadIds]);

    // Re-cargar cuando cambia el usuario
    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    // ─── Acciones ──────────────────────────────────────────────────────────────

    const markAsRead = useCallback((id) => {
        const readIds = getReadIds();
        readIds.add(id);
        saveReadIds(readIds);
        setNotifications(prev =>
            prev.map(n => n.id === id ? { ...n, read: true } : n)
        );
    }, [getReadIds, saveReadIds]);

    const markAllAsRead = useCallback(() => {
        const allIds = new Set(notifications.map(n => n.id));
        saveReadIds(allIds);
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    }, [notifications, saveReadIds]);

    const unreadCount = notifications.filter(n => !n.read).length;

    return (
        <NotificationsContext.Provider value={{
            notifications,
            unreadCount,
            loading,
            markAsRead,
            markAllAsRead,
            refresh: fetchNotifications,
        }}>
            {children}
        </NotificationsContext.Provider>
    );
};

export const useNotifications = () => useContext(NotificationsContext);
