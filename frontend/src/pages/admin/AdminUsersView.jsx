import React, { useState, useEffect } from 'react';
import SidebarAdmin from '../../components/SidebarAdmin';
import HeaderCoord from '../../components/HeaderCoord';
import { 
    Users, Search, UserPlus, Key, AlertCircle, CheckCircle, 
    ChevronLeft, ChevronRight, RefreshCw, XCircle, Check, X
} from 'lucide-react';
import api from '../../api/axios';

export default function AdminUsersView() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [rolFilter, setRolFilter] = useState('');
    const [activoFilter, setActivoFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);

    // Modal Crear Usuario
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [createForm, setCreateForm] = useState({
        codigo: '',
        nombre: '',
        apellidos: '',
        email: '',
        password: '',
        rol: 'coordinador',
        carrera: 'Ingeniería en Computación',
    });
    const [createError, setCreateError] = useState('');
    const [createLoading, setCreateLoading] = useState(false);

    // Modal Reset Password
    const [isResetOpen, setIsResetOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [newPassword, setNewPassword] = useState('');
    const [resetError, setResetError] = useState('');
    const [resetSuccess, setResetSuccess] = useState('');
    const [resetLoading, setResetLoading] = useState(false);

    // Catálogo de Carreras
    const [carreras, setCarreras] = useState([]);

    const fetchCarreras = async () => {
        try {
            const res = await api.get('/admin/carreras');
            setCarreras(res.data || []);
        } catch (e) {
            console.error("Error al cargar carreras:", e);
        }
    };

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = {
                page,
                limit: 15,
            };
            if (rolFilter) params.rol = rolFilter;
            if (activoFilter !== '') params.activo = activoFilter === 'true';
            if (search.trim()) params.search = search.trim();

            const res = await api.get('/admin/users', { params });
            setUsers(res.data.items || []);
            setTotalPages(res.data.pages || 1);
            setTotalUsers(res.data.total || 0);
        } catch (err) {
            console.error("Error al obtener usuarios:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCarreras();
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [page, rolFilter, activoFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        fetchUsers();
    };

    const handleToggleStatus = async (user) => {
        const accion = user.activo ? 'desactivar' : 'activar';
        if (!window.confirm(`¿Estás seguro de que deseas ${accion} la cuenta de ${user.nombre} (${user.codigo_estudiante})?`)) {
            return;
        }

        try {
            await api.patch(`/admin/users/${user.id}/status`, {
                activo: !user.activo,
            });
            fetchUsers();
        } catch (err) {
            alert(err.response?.data?.detail || "Error al cambiar el estado del usuario.");
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setCreateError('');
        setCreateLoading(true);

        try {
            await api.post('/admin/users', createForm);
            setIsCreateOpen(false);
            setCreateForm({
                codigo: '',
                nombre: '',
                apellidos: '',
                email: '',
                password: '',
                rol: 'coordinador',
                carrera: 'Ingeniería en Computación',
            });
            fetchUsers();
        } catch (err) {
            setCreateError(err.response?.data?.detail || "No se pudo registrar el usuario.");
        } finally {
            setCreateLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!selectedUser) return;
        setResetError('');
        setResetSuccess('');
        setResetLoading(true);

        try {
            await api.post(`/admin/users/${selectedUser.id}/reset-password`, {
                nueva_password: newPassword,
            });
            setResetSuccess("Contraseña actualizada exitosamente.");
            setTimeout(() => {
                setIsResetOpen(false);
                setSelectedUser(null);
                setNewPassword('');
                setResetSuccess('');
            }, 1800);
        } catch (err) {
            setResetError(err.response?.data?.detail || "No se pudo restablecer la contraseña.");
        } finally {
            setResetLoading(false);
        }
    };

    const getRoleBadge = (rol) => {
        switch (rol?.toLowerCase()) {
            case 'admin':
                return <span className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-100 rounded-full text-xs font-bold">Administrador</span>;
            case 'coordinador':
                return <span className="px-2.5 py-1 bg-orange-50 text-[var(--rose-700)] border border-orange-100 rounded-full text-xs font-bold">Coordinador</span>;
            default:
                return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-xs font-bold">Estudiante</span>;
        }
    };

    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>
            <SidebarAdmin />

            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                <HeaderCoord />

                <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 pb-20">
                    <div className="max-w-7xl mx-auto space-y-6">

                        {/* Encabezado */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--rose-900)' }}>
                                    Usuarios del sistema
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    Control general de cuentas, roles y restablecimiento de credenciales ({totalUsers} registrados)
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setIsCreateOpen(true)}
                                    className="px-4 py-2.5 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer hover:opacity-90"
                                    style={{ backgroundColor: 'var(--rose-700)' }}
                                >
                                    <UserPlus size={16} /> Crear usuario institucional
                                </button>
                                <button
                                    onClick={fetchUsers}
                                    title="Actualizar listado"
                                    className="p-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl transition-colors cursor-pointer hover:text-[var(--rose-700)] shadow-sm"
                                >
                                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                                </button>
                            </div>
                        </div>

                        {/* Filtros de Búsqueda */}
                        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3">
                            <form onSubmit={handleSearchSubmit} className="flex-1 relative">
                                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Buscar por código, nombre o correo institucional..."
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none transition-colors"
                                    style={{ color: 'var(--rose-900)' }}
                                />
                            </form>

                            <div className="flex flex-wrap gap-2.5">
                                <select
                                    value={rolFilter}
                                    onChange={(e) => { setRolFilter(e.target.value); setPage(1); }}
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white font-medium text-gray-700 outline-none"
                                >
                                    <option value="">Todos los roles</option>
                                    <option value="estudiante">Estudiantes</option>
                                    <option value="coordinador">Coordinadores</option>
                                    <option value="admin">Administradores</option>
                                </select>

                                <select
                                    value={activoFilter}
                                    onChange={(e) => { setActivoFilter(e.target.value); setPage(1); }}
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white font-medium text-gray-700 outline-none"
                                >
                                    <option value="">Todos los estados</option>
                                    <option value="true">Activos</option>
                                    <option value="false">Inactivos</option>
                                </select>
                            </div>
                        </div>

                        {/* Tabla de Usuarios */}
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                            {loading ? (
                                <div className="py-20 flex justify-center items-center">
                                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
                                </div>
                            ) : users.length === 0 ? (
                                <div className="py-16 text-center text-gray-400 text-sm">
                                    No se encontraron cuentas con los criterios de búsqueda seleccionados.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-100 text-gray-400 text-xs uppercase tracking-wider bg-gray-50/50">
                                                <th className="py-3.5 px-6 font-semibold">Usuario</th>
                                                <th className="py-3.5 px-4 font-semibold">Código institucional</th>
                                                <th className="py-3.5 px-4 font-semibold">Rol</th>
                                                <th className="py-3.5 px-4 font-semibold">Carrera o adscripción</th>
                                                <th className="py-3.5 px-4 font-semibold text-center">Estado</th>
                                                <th className="py-3.5 px-6 font-semibold text-right">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-50">
                                            {users.map((u) => (
                                                <tr key={u.id} className="hover:bg-gray-50/60 transition-colors">
                                                    <td className="py-3.5 px-6">
                                                        <div className="font-bold text-gray-800">
                                                            {u.nombre} {u.apellidos || ''}
                                                        </div>
                                                        <div className="text-xs text-gray-400 font-normal">
                                                            {u.email}
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-4 font-mono font-semibold text-gray-700 text-xs">
                                                        {u.codigo_estudiante}
                                                    </td>
                                                    <td className="py-3.5 px-4">
                                                        {getRoleBadge(u.rol)}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-xs text-gray-600 max-w-[200px] truncate" title={u.carrera || 'No asignada'}>
                                                        {u.carrera || '—'}
                                                    </td>
                                                    <td className="py-3.5 px-4 text-center">
                                                        {u.activo ? (
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                                                                <Check size={11} /> Activo
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-100">
                                                                <X size={11} /> Inactivo
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="py-3.5 px-6 text-right space-x-1 whitespace-nowrap">
                                                        <button
                                                            onClick={() => {
                                                                setSelectedUser(u);
                                                                setNewPassword('');
                                                                setResetError('');
                                                                setResetSuccess('');
                                                                setIsResetOpen(true);
                                                            }}
                                                            title="Restablecer contraseña"
                                                            className="p-1.5 text-gray-400 hover:text-[var(--rose-700)] hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                                                        >
                                                            <Key size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleStatus(u)}
                                                            title={u.activo ? "Suspender cuenta" : "Reactivar cuenta"}
                                                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${u.activo ? 'text-gray-400 hover:text-red-600 hover:bg-red-50' : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'}`}
                                                        >
                                                            {u.activo ? <XCircle size={16} /> : <CheckCircle size={16} />}
                                                        </button>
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

            {/* MODAL: Crear Usuario */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 animate-fade-in-up">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-xl font-extrabold text-gray-800">Crear usuario institucional</h3>
                                <p className="text-xs text-gray-400">Alta de cuenta para coordinación de carrera o administración</p>
                            </div>
                            <button
                                onClick={() => setIsCreateOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-xl hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateUser} className="space-y-4 pt-4">
                            {createError && (
                                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold border border-red-200 flex items-center gap-2">
                                    <AlertCircle size={16} />
                                    <span>{createError}</span>
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Nombre(s) *</label>
                                    <input
                                        type="text"
                                        required
                                        value={createForm.nombre}
                                        onChange={(e) => setCreateForm({ ...createForm, nombre: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Apellidos</label>
                                    <input
                                        type="text"
                                        value={createForm.apellidos}
                                        onChange={(e) => setCreateForm({ ...createForm, apellidos: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Código institucional *</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="Ej. 220616369"
                                        value={createForm.codigo}
                                        onChange={(e) => setCreateForm({ ...createForm, codigo: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Rol en el sistema *</label>
                                    <select
                                        value={createForm.rol}
                                        onChange={(e) => setCreateForm({ ...createForm, rol: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none bg-white font-medium"
                                    >
                                        <option value="coordinador">Coordinador de carrera</option>
                                        <option value="admin">Administrador general</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Correo institucional *</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="usuario@cualtos.udg.mx"
                                    value={createForm.email}
                                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                                />
                            </div>

                            {createForm.rol === 'coordinador' && (
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Carrera asignada *</label>
                                    <select
                                        value={createForm.carrera}
                                        onChange={(e) => setCreateForm({ ...createForm, carrera: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none bg-white font-medium"
                                    >
                                        {carreras.map((c, i) => (
                                            <option key={i} value={c.nombre || c.nombre_carrera}>
                                                {c.nombre || c.nombre_carrera}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Contraseña temporal *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Mínimo 6 caracteres"
                                    value={createForm.password}
                                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setIsCreateOpen(false)}
                                    className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={createLoading}
                                    className="px-5 py-2.5 rounded-xl text-white text-xs font-bold transition-all disabled:opacity-60 cursor-pointer"
                                    style={{ backgroundColor: 'var(--rose-700)' }}
                                >
                                    {createLoading ? 'Registrando...' : 'Registrar usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: Restablecer Contraseña */}
            {isResetOpen && selectedUser && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100 animate-fade-in-up">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-800">Restablecer contraseña</h3>
                                <p className="text-xs text-gray-400">{selectedUser.nombre} ({selectedUser.codigo_estudiante})</p>
                            </div>
                            <button
                                onClick={() => setIsResetOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-xl hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleResetPassword} className="space-y-4 pt-4">
                            {resetError && (
                                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold border border-red-200 flex items-center gap-2">
                                    <AlertCircle size={16} />
                                    <span>{resetError}</span>
                                </div>
                            )}

                            {resetSuccess && (
                                <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl text-xs font-semibold border border-emerald-200 flex items-center gap-2">
                                    <CheckCircle size={16} />
                                    <span>{resetSuccess}</span>
                                </div>
                            )}

                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Nueva contraseña temporal *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ingresa la nueva contraseña"
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm outline-none"
                                />
                            </div>

                            <div className="flex justify-end gap-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsResetOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={resetLoading}
                                    className="px-5 py-2 rounded-xl text-white text-xs font-bold transition-all disabled:opacity-60 cursor-pointer"
                                    style={{ backgroundColor: 'var(--rose-700)' }}
                                >
                                    {resetLoading ? 'Actualizando...' : 'Actualizar contraseña'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}
