import React, { useState, useEffect } from 'react';
import SidebarAdmin from '../../components/SidebarAdmin';
import HeaderCoord from '../../components/HeaderCoord';
import { 
    ShieldAlert, Search, RefreshCw, ChevronLeft, ChevronRight,
    Clock, Globe
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminAuditView() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [tipoFilter, setTipoFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalLogs, setTotalLogs] = useState(0);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 25,
            };
            if (tipoFilter) params.tipo = tipoFilter;
            if (search.trim()) params.search = search.trim();

            const res = await api.get('/admin/auditoria', { params });
            setLogs(res.data.items || []);
            setTotalPages(res.data.pages || 1);
            setTotalLogs(res.data.total || 0);
        } catch (err) {
            console.error("Error al obtener auditoría:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, [page, tipoFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        fetchLogs();
    };

    const getEventBadge = (tipo) => {
        if (!tipo) return null;
        if (tipo.includes('APROBADA') || tipo.includes('EXITOSO')) {
            return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-mono text-[11px] font-bold rounded-lg border border-emerald-100">{tipo}</span>;
        }
        if (tipo.includes('RECHAZADA') || tipo.includes('CAMBIADO')) {
            return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 font-mono text-[11px] font-bold rounded-lg border border-amber-100">{tipo}</span>;
        }
        if (tipo.includes('ADMIN') || tipo.includes('PASSWORD') || tipo.includes('COORDINADOR')) {
            return <span className="px-2.5 py-1 bg-purple-50 text-purple-700 font-mono text-[11px] font-bold rounded-lg border border-purple-100">{tipo}</span>;
        }
        return <span className="px-2.5 py-1 bg-orange-50 text-[var(--rose-700)] font-mono text-[11px] font-bold rounded-lg border border-orange-100">{tipo}</span>;
    };

    const formatTimestamp = (iso) => {
        if (!iso) return '—';
        const d = new Date(iso);
        return d.toLocaleString('es-MX', {
            dateStyle: 'short',
            timeStyle: 'medium',
        });
    };

    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>
            <SidebarAdmin />

            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                <HeaderCoord />

                <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 pb-20">
                    <div className="max-w-7xl mx-auto space-y-6">

                        {/* Título */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-3" style={{ color: 'var(--rose-900)' }}>
                                    <ShieldAlert className="text-[var(--rose-700)]" /> Bitácora de auditoría
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    Registro inmutable de trazabilidad y eventos del sistema ({totalLogs} eventos registrados)
                                </p>
                            </div>
                            <button
                                onClick={fetchLogs}
                                title="Actualizar bitácora"
                                className="px-4 py-2.5 bg-white border border-gray-200 text-gray-700 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-colors flex items-center gap-2 cursor-pointer hover:text-[var(--rose-700)] self-start sm:self-auto"
                            >
                                <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                                Actualizar
                            </button>
                        </div>

                        {/* Barra de Filtros */}
                        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3">
                            <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar por correo institucional, dirección IP o evento..."
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none transition-colors"
                                    style={{ color: 'var(--rose-900)' }}
                                />
                            </form>

                            <select
                                value={tipoFilter}
                                onChange={(e) => { setTipoFilter(e.target.value); setPage(1); }}
                                className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white font-medium text-gray-700 outline-none"
                            >
                                <option value="">Todos los eventos</option>
                                <option value="LOGIN_EXITOSO">Inicio de sesión exitoso</option>
                                <option value="SOLICITUD_CREADA">Solicitud creada</option>
                                <option value="SOLICITUD_APROBADA">Solicitud aprobada</option>
                                <option value="SOLICITUD_RECHAZADA">Solicitud rechazada</option>
                                <option value="COORDINADOR_CARRERA_ACTUALIZADA">Carrera de coordinador actualizada</option>
                                <option value="USUARIO_CREADO_POR_ADMIN">Usuario creado por administrador</option>
                                <option value="ESTADO_USUARIO_CAMBIADO">Estado de usuario modificado</option>
                                <option value="PASSWORD_RESTABLECIDO_POR_ADMIN">Contraseña restablecida por administrador</option>
                            </select>
                        </div>

                        {/* Tabla de Registros */}
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                            {loading ? (
                                <div className="py-20 flex justify-center items-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
                                </div>
                            ) : logs.length === 0 ? (
                                <div className="py-16 text-center text-gray-400 text-sm">
                                    No hay registros de auditoría que coincidan con la búsqueda.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50">
                                                <th className="py-3.5 px-6 font-semibold">Fecha y hora</th>
                                                <th className="py-3.5 px-4 font-semibold">Tipo de evento</th>
                                                <th className="py-3.5 px-4 font-semibold">Usuario responsable</th>
                                                <th className="py-3.5 px-4 font-semibold">Dirección IP</th>
                                                <th className="py-3.5 px-6 font-semibold">Detalles de la acción</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {logs.map((log) => (
                                                <tr key={log.id} className="hover:bg-gray-50/60 transition-colors">
                                                    <td className="py-3.5 px-6 text-xs text-gray-500 font-mono whitespace-nowrap">
                                                        <span className="flex items-center gap-1.5">
                                                            <Clock size={13} className="text-gray-400" />
                                                            {formatTimestamp(log.marca_tiempo_utc)}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {getEventBadge(log.tipo_evento)}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-xs font-medium text-gray-700">
                                                        {log.correo_usuario || log.id_usuario || 'Sistema / proceso'}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-xs text-gray-500 font-mono">
                                                        <span className="flex items-center gap-1">
                                                            <Globe size={13} className="text-gray-400" />
                                                            {log.ip_origen}
                                                        </span>
                                                    </td>
                                                    <td className="py-3.5 px-6 text-xs text-gray-600 font-mono max-w-sm">
                                                        <div className="bg-gray-50 p-2 rounded-lg border border-gray-100 overflow-x-auto truncate">
                                                            {typeof log.detalles_accion === 'object'
                                                                ? JSON.stringify(log.detalles_accion)
                                                                : String(log.detalles_accion || '—')}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Paginación */}
                            {totalPages > 1 && (
                                <div className="p-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                                    <span>Página {page} de {totalPages}</span>
                                    <div className="flex gap-1.5">
                                        <button
                                            disabled={page <= 1}
                                            onClick={() => setPage(p => p - 1)}
                                            className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors cursor-pointer"
                                        >
                                            <ChevronLeft size={16} />
                                        </button>
                                        <button
                                            disabled={page >= totalPages}
                                            onClick={() => setPage(p => p + 1)}
                                            className="p-1.5 rounded-lg border border-gray-200 disabled:opacity-40 hover:bg-gray-50 transition-colors cursor-pointer"
                                        >
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
