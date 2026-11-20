import React, { useState, useEffect } from 'react';
import SidebarAdmin from '../../components/SidebarAdmin';
import HeaderCoord from '../../components/HeaderCoord';
import { 
    GraduationCap, UserPlus, Search, Key, X, AlertCircle, 
    CheckCircle, RefreshCw, Check, XCircle, ArrowLeftRight,
    Mail, Hash, Clock, CircleUserRound, Building2, ShieldCheck
} from 'lucide-react';
import api, { resolveAssetUrl } from '../../api/axios';

export default function AdminCoordinatorsView() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [divisionFilter, setDivisionFilter] = useState('Todas');

    // Modal Crear Coordinador
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [createForm, setCreateForm] = useState({
        codigo: '',
        nombre: '',
        apellidos: '',
        email: '',
        password: '',
        carrera: 'Ingeniería en Computación',
        rol: 'coordinador',
    });
    const [createLoading, setCreateLoading] = useState(false);
    const [createError, setCreateError] = useState('');

    // Modal Reasignar Carrera
    const [isReassignOpen, setIsReassignOpen] = useState(false);
    const [selectedCoord, setSelectedCoord] = useState(null);
    const [targetCareer, setTargetCareer] = useState('');
    const [reassignLoading, setReassignLoading] = useState(false);
    const [reassignError, setReassignError] = useState('');

    // Modal Reset Password
    const [isResetOpen, setIsResetOpen] = useState(false);
    const [targetUserReset, setTargetUserReset] = useState(null);
    const [newPassword, setNewPassword] = useState('');
    const [resetLoading, setResetLoading] = useState(false);
    const [resetSuccess, setResetSuccess] = useState('');
    const [resetError, setResetError] = useState('');

    const fetchCoordinators = async () => {
        setLoading(true);
        try {
            const res = await api.get('/admin/coordinadores');
            setData(res.data);
        } catch (err) {
            console.error("Error al cargar coordinadores:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoordinators();
    }, []);

    const handleCreateCoordinator = async (e) => {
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
                carrera: 'Ingeniería en Computación',
                rol: 'coordinador',
            });
            fetchCoordinators();
        } catch (err) {
            setCreateError(err.response?.data?.detail || "No se pudo registrar el coordinador.");
        } finally {
            setCreateLoading(false);
        }
    };

    const handleReassignCareer = async (e) => {
        e.preventDefault();
        if (!selectedCoord || !targetCareer) return;
        setReassignError('');
        setReassignLoading(true);

        try {
            await api.patch(`/admin/coordinadores/${selectedCoord.id}/carrera`, {
                carrera: targetCareer,
            });
            setIsReassignOpen(false);
            setSelectedCoord(null);
            fetchCoordinators();
        } catch (err) {
            setReassignError(err.response?.data?.detail || "No se pudo reasignar la carrera.");
        } finally {
            setReassignLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!targetUserReset) return;
        setResetError('');
        setResetSuccess('');
        setResetLoading(true);

        try {
            await api.post(`/admin/users/${targetUserReset.id}/reset-password`, {
                nueva_password: newPassword,
            });
            setResetSuccess("Contraseña actualizada exitosamente.");
            setTimeout(() => {
                setIsResetOpen(false);
                setTargetUserReset(null);
                setNewPassword('');
                setResetSuccess('');
            }, 1800);
        } catch (err) {
            setResetError(err.response?.data?.detail || "No se pudo restablecer la contraseña.");
        } finally {
            setResetLoading(false);
        }
    };

    const handleToggleStatus = async (coord) => {
        const accion = coord.activo ? 'desactivar' : 'activar';
        if (!window.confirm(`¿Deseas ${accion} la cuenta de coordinación de ${coord.nombre}?`)) {
            return;
        }

        try {
            await api.patch(`/admin/users/${coord.id}/status`, {
                activo: !coord.activo,
            });
            fetchCoordinators();
        } catch (err) {
            alert(err.response?.data?.detail || "Error al modificar el estado.");
        }
    };

    // Filtros de búsqueda y división
    const carrerasFiltradas = (data?.carreras || []).filter((item) => {
        const matchSearch = 
            item.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.clave.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.coordinador?.nombre || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (item.coordinador?.codigo || '').toLowerCase().includes(searchTerm.toLowerCase());

        const matchDivision = 
            divisionFilter === 'Todas' || item.division === divisionFilter;

        return matchSearch && matchDivision;
    });

    const divisionesUnicas = [
        'Todas',
        'Ciencias Agropecuarias e Ingenierías',
        'Ciencias de la Salud',
        'Ciencias Sociales y de la Cultura'
    ];

    return (
        <div className="flex h-screen font-sans transition-colors duration-500 overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>
            <SidebarAdmin />

            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                <HeaderCoord />

                <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 pb-20">
                    <div className="max-w-7xl mx-auto space-y-6">

                        {/* Encabezado Principal */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--rose-900)' }}>
                                    Gestión de coordinadores
                                </h1>
                                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                                    Asignación oficial de autoridades académicas por carrera en CUAltos
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => setIsCreateOpen(true)}
                                    className="px-4 py-2.5 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer hover:opacity-90"
                                    style={{ backgroundColor: 'var(--rose-700)' }}
                                >
                                    <UserPlus size={16} /> Registrar coordinador
                                </button>
                                <button
                                    onClick={fetchCoordinators}
                                    title="Actualizar listado"
                                    className="p-2.5 bg-white border border-gray-200 text-gray-600 rounded-xl transition-colors cursor-pointer hover:text-[var(--rose-700)] shadow-sm"
                                >
                                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                                </button>
                            </div>
                        </div>

                        {/* Tarjetas de Cobertura Institucional */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Total de programas educativos</p>
                                    <h3 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--rose-900)' }}>
                                        {loading ? "..." : (data?.cobertura?.total_carreras || 14)}
                                    </h3>
                                    <p className="text-[11px] text-gray-500 mt-1">Oferta académica CUAltos</p>
                                </div>
                                <div className="p-3 rounded-xl bg-orange-50 text-[var(--rose-700)]">
                                    <GraduationCap size={24} />
                                </div>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Carreras con coordinador asignado</p>
                                    <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
                                        {loading ? "..." : (data?.cobertura?.carreras_cubiertas || 0)}
                                    </h3>
                                    <p className="text-[11px] text-emerald-600 font-semibold mt-1">100% de cobertura activa</p>
                                </div>
                                <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
                                    <CheckCircle size={24} />
                                </div>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Coordinadores registrados</p>
                                    <h3 className="text-2xl font-extrabold mt-1" style={{ color: 'var(--rose-900)' }}>
                                        {loading ? "..." : (data?.cobertura?.total_coordinadores || 0)}
                                    </h3>
                                    <p className="text-[11px] text-gray-500 mt-1">Cuentas con rol de coordinación</p>
                                </div>
                                <div className="p-3 rounded-xl bg-slate-100 text-slate-700">
                                    <ShieldCheck size={24} />
                                </div>
                            </div>

                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
                                <div>
                                    <p className="text-xs font-bold text-gray-400">Carreras vacantes</p>
                                    <h3 className={`text-2xl font-extrabold mt-1 ${(data?.cobertura?.carreras_vacantes || 0) > 0 ? 'text-amber-600' : 'text-gray-400'}`}>
                                        {loading ? "..." : (data?.cobertura?.carreras_vacantes || 0)}
                                    </h3>
                                    <p className="text-[11px] text-gray-500 mt-1">Sin coordinador designado</p>
                                </div>
                                <div className="p-3 rounded-xl bg-amber-50 text-amber-700">
                                    <Building2 size={24} />
                                </div>
                            </div>
                        </div>

                        {/* Barra de Búsqueda y Filtro por División */}
                        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-3">
                            <div className="flex-1 relative">
                                <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Buscar por carrera, clave o nombre del coordinador..."
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm outline-none transition-colors"
                                    style={{ color: 'var(--rose-900)' }}
                                />
                            </div>

                            <div className="flex items-center gap-2">
                                <select
                                    value={divisionFilter}
                                    onChange={(e) => setDivisionFilter(e.target.value)}
                                    className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm bg-white font-medium text-gray-700 outline-none"
                                >
                                    {divisionesUnicas.map((div, idx) => (
                                        <option key={idx} value={div}>
                                            {div === 'Todas' ? 'Todas las divisiones' : div}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* Grilla de Carreras y Coordinadores */}
                        {loading ? (
                            <div className="py-20 flex justify-center items-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
                            </div>
                        ) : carrerasFiltradas.length === 0 ? (
                            <div className="bg-white rounded-3xl p-12 text-center text-gray-400 text-sm border border-gray-100">
                                No se encontraron programas educativos con el filtro indicado.
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {carrerasFiltradas.map((item, idx) => {
                                    const coord = item.coordinador;
                                    return (
                                        <div
                                            key={idx}
                                            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                                        >
                                            {/* Cabecera de la Carrera */}
                                            <div>
                                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                                    <span className="px-2.5 py-0.5 rounded-md text-[11px] font-mono font-bold text-[var(--rose-700)] bg-orange-50 border border-orange-100">
                                                        {item.clave || 'UdeG'}
                                                    </span>
                                                    <span className="text-[11px] font-medium text-gray-400 truncate max-w-[200px]" title={item.division}>
                                                        {item.division}
                                                    </span>
                                                </div>
                                                <h3 className="font-extrabold text-base text-gray-800 leading-snug">
                                                    {item.nombre}
                                                </h3>
                                            </div>

                                            {/* Ficha del Coordinador Asignado */}
                                            {coord ? (
                                                <div className="p-3.5 bg-gray-50/70 rounded-xl border border-gray-100 flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <div className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden">
                                                            {coord.foto_perfil ? (
                                                                <img src={resolveAssetUrl(coord.foto_perfil)} alt={coord.nombre} className="w-full h-full object-cover" />
                                                            ) : (
                                                                <CircleUserRound size={24} className="text-gray-400" />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="font-bold text-sm text-gray-800 truncate">
                                                                {coord.nombre} {coord.apellidos || ''}
                                                            </div>
                                                            <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                                                                <span className="font-mono">{coord.codigo}</span>
                                                                <span>•</span>
                                                                <span className="truncate max-w-[150px]" title={coord.email}>{coord.email}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${coord.activo ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
                                                        {coord.activo ? 'Activo' : 'Suspendido'}
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="p-4 bg-amber-50/60 rounded-xl border border-dashed border-amber-200 text-center">
                                                    <p className="text-xs text-amber-800 font-semibold">Vacante sin asignar</p>
                                                    <p className="text-[11px] text-amber-600 mt-0.5">Esta carrera aún no tiene coordinador</p>
                                                </div>
                                            )}

                                            {/* Barra de Acciones del Coordinador */}
                                            <div className="pt-2 border-t border-gray-100 flex items-center justify-between gap-2">
                                                <button
                                                    onClick={() => {
                                                        setSelectedCoord(coord);
                                                        setTargetCareer(item.nombre);
                                                        setReassignError('');
                                                        setIsReassignOpen(true);
                                                    }}
                                                    className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                                                >
                                                    <ArrowLeftRight size={13} />
                                                    Reasignar carrera
                                                </button>

                                                {coord && (
                                                    <div className="flex items-center gap-1">
                                                        <button
                                                            onClick={() => {
                                                                setTargetUserReset(coord);
                                                                setNewPassword('');
                                                                setResetError('');
                                                                setResetSuccess('');
                                                                setIsResetOpen(true);
                                                            }}
                                                            title="Restablecer contraseña"
                                                            className="p-1.5 text-gray-400 hover:text-[var(--rose-700)] hover:bg-orange-50 rounded-lg transition-colors cursor-pointer"
                                                        >
                                                            <Key size={15} />
                                                        </button>
                                                        <button
                                                            onClick={() => handleToggleStatus(coord)}
                                                            title={coord.activo ? "Suspender cuenta" : "Reactivar cuenta"}
                                                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${coord.activo ? 'text-gray-400 hover:text-red-600 hover:bg-red-50' : 'text-gray-400 hover:text-emerald-600 hover:bg-emerald-50'}`}
                                                        >
                                                            {coord.activo ? <XCircle size={15} /> : <CheckCircle size={15} />}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                    </div>
                </div>
            </div>

            {/* MODAL: Registrar Coordinador */}
            {isCreateOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-gray-100 animate-fade-in-up">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-xl font-extrabold text-gray-800">Registrar coordinador</h3>
                                <p className="text-xs text-gray-400">Creación de cuenta y asignación de carrera oficial</p>
                            </div>
                            <button
                                onClick={() => setIsCreateOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-xl hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleCreateCoordinator} className="space-y-4 pt-4">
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
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Código de empleado *</label>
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
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Correo institucional *</label>
                                    <input
                                        type="email"
                                        required
                                        placeholder="coordinador@cualtos.udg.mx"
                                        value={createForm.email}
                                        onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-700 block mb-1">Carrera asignada *</label>
                                <select
                                    value={createForm.carrera}
                                    onChange={(e) => setCreateForm({ ...createForm, carrera: e.target.value })}
                                    className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none bg-white font-medium"
                                >
                                    {(data?.carreras || []).map((c, i) => (
                                        <option key={i} value={c.nombre}>
                                            {c.nombre}
                                        </option>
                                    ))}
                                </select>
                            </div>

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
                                    {createLoading ? 'Registrando...' : 'Registrar coordinador'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: Reasignar Carrera */}
            {isReassignOpen && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100 animate-fade-in-up">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-800">Reasignar carrera</h3>
                                <p className="text-xs text-gray-400">
                                    {selectedCoord ? `${selectedCoord.nombre} (${selectedCoord.codigo})` : 'Selecciona un coordinador'}
                                </p>
                            </div>
                            <button
                                onClick={() => setIsReassignOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-xl hover:bg-gray-100"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleReassignCareer} className="space-y-4 pt-4">
                            {reassignError && (
                                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold border border-red-200 flex items-center gap-2">
                                    <AlertCircle size={16} />
                                    <span>{reassignError}</span>
                                </div>
                            )}

                            {!selectedCoord ? (
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Seleccionar coordinador disponible</label>
                                    <select
                                        onChange={(e) => {
                                            const coord = (data?.coordinadores || []).find(c => c.id === e.target.value);
                                            setSelectedCoord(coord);
                                        }}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none bg-white font-medium"
                                        defaultValue=""
                                    >
                                        <option value="" disabled>Elige un coordinador...</option>
                                        {(data?.coordinadores || []).map((c, i) => (
                                            <option key={i} value={c.id}>
                                                {c.nombre} {c.apellidos || ''} ({c.codigo}) — {c.carrera || 'Sin carrera'}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            ) : (
                                <div>
                                    <label className="text-xs font-bold text-gray-700 block mb-1">Nueva carrera asignada</label>
                                    <select
                                        value={targetCareer}
                                        onChange={(e) => setTargetCareer(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm outline-none bg-white font-medium"
                                    >
                                        {(data?.carreras || []).map((c, i) => (
                                            <option key={i} value={c.nombre}>
                                                {c.nombre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setIsReassignOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-bold hover:bg-gray-50 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={reassignLoading || !selectedCoord}
                                    className="px-5 py-2 rounded-xl text-white text-xs font-bold transition-all disabled:opacity-60 cursor-pointer"
                                    style={{ backgroundColor: 'var(--rose-700)' }}
                                >
                                    {reassignLoading ? 'Guardando...' : 'Confirmar asignación'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL: Restablecer Contraseña */}
            {isResetOpen && targetUserReset && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100 animate-fade-in-up">
                        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                            <div>
                                <h3 className="text-lg font-extrabold text-gray-800">Restablecer contraseña</h3>
                                <p className="text-xs text-gray-400">{targetUserReset.nombre} ({targetUserReset.codigo})</p>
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
