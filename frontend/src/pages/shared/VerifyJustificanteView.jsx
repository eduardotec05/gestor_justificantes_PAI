import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
    ShieldCheck,
    XCircle,
    AlertTriangle,
    User,
    GraduationCap,
    Calendar,
    Clock,
    FileText,
    Tag,
    CheckCircle2,
    Loader2,
} from 'lucide-react';
import api from '../../api/axios';
import { formatDate } from '../../utils/dateFormatter';
import logoCUAltos from '../../assets/logo-cualtos.png';
import logoSIJAF from '../../assets/logo-sijaf.png';

const MOTIVO_LABELS = {
    enfermedad: 'Enfermedad',
    comision_academica: 'Comisión académica',
    fuerza_mayor: 'Fuerza mayor',
    causas_academicas: 'Causas académicas',
    asuntos_personales: 'Asuntos personales',
    participacion_eventos: 'Participación en eventos',
    otro: 'Otro',
};

const formatDateTime = (isoString) => {
    if (!isoString) return 'No disponible';
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return 'No disponible';
    return d.toLocaleString('es-MX', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function VerifyJustificanteView() {
    const { folio } = useParams();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState(null);
    const [notFound, setNotFound] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchVerification = async () => {
            setLoading(true);
            setNotFound(false);
            setError('');
            try {
                const decodedFolio = decodeURIComponent(folio || '');
                const response = await api.get(`/solicitudes/verificar/${encodeURIComponent(decodedFolio)}`);
                setData(response.data);
            } catch (err) {
                if (err.response?.status === 404) {
                    setNotFound(true);
                } else {
                    setError('No se pudo conectar con el servidor de verificación. Intenta nuevamente.');
                }
            } finally {
                setLoading(false);
            }
        };

        if (folio) {
            fetchVerification();
        } else {
            setNotFound(true);
            setLoading(false);
        }
    }, [folio]);

    const formatMotivo = (raw) => {
        if (!raw) return 'No especificado';
        const key = raw.toLowerCase();
        if (MOTIVO_LABELS[key]) return MOTIVO_LABELS[key];
        const clean = raw.replace(/_/g, ' ');
        return clean.charAt(0).toUpperCase() + clean.slice(1);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden" style={{ backgroundColor: 'var(--bg-main)' }}>
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-3xl opacity-30 pointer-events-none" style={{ backgroundColor: 'var(--rose-400)' }} />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-3xl opacity-20 pointer-events-none" style={{ backgroundColor: 'var(--rose-900)' }} />

            <div className="w-full max-w-2xl relative z-10 my-6">
                <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in-up">
                    {/* Header institucional */}
                    <div className="px-6 sm:px-8 pt-6 pb-4 border-b border-gray-100 bg-gradient-to-b from-rose-50/50 to-white">
                        <div className="flex items-center justify-between gap-4 mb-4">
                            <img src={logoCUAltos} alt="CUAltos Logo" className="h-12 sm:h-14 object-contain mix-blend-multiply" />
                            <img src={logoSIJAF} alt="SIJAF Logo" className="h-14 sm:h-16 object-contain mix-blend-multiply" />
                        </div>
                        <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight text-center">
                            Verificación oficial de justificante
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-500 text-center mt-1 font-medium">
                            Centro Universitario de los Altos · Sistema SIJAF
                        </p>
                    </div>

                    <div className="p-6 sm:p-8">
                        {loading ? (
                            <div className="py-14 flex flex-col items-center justify-center gap-3 text-gray-500">
                                <Loader2 className="w-10 h-10 animate-spin text-[var(--rose-700)]" />
                                <p className="text-sm font-semibold">Consultando registro oficial...</p>
                            </div>
                        ) : notFound ? (
                            <div className="py-8 text-center space-y-4">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center">
                                    <XCircle className="w-9 h-9 text-red-600" />
                                </div>
                                <h2 className="text-xl font-extrabold text-red-700">Justificante no encontrado</h2>
                                <p className="text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
                                    No existe ningún registro oficial asociado al folio{' '}
                                    <span className="font-mono font-bold text-gray-900">{folio}</span>.
                                    Este documento no puede comprobar su autenticidad en el sistema.
                                </p>
                            </div>
                        ) : error ? (
                            <div className="py-8 text-center space-y-4">
                                <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center">
                                    <AlertTriangle className="w-9 h-9 text-amber-600" />
                                </div>
                                <h2 className="text-xl font-extrabold text-amber-800">Error de verificación</h2>
                                <p className="text-sm text-gray-600">{error}</p>
                            </div>
                        ) : data && (
                            <div className="space-y-6">
                                {/* Banner de validez */}
                                {data.valido ? (
                                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
                                            <ShieldCheck className="w-7 h-7 text-emerald-700" />
                                        </div>
                                        <div>
                                            <p className="text-base sm:text-lg font-extrabold text-emerald-800">
                                                Justificante legítimo y aprobado
                                            </p>
                                            <p className="text-xs sm:text-sm text-emerald-700 font-medium mt-0.5">
                                                Este documento cuenta con registro oficial válido en la coordinación de carrera.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                                            <AlertTriangle className="w-7 h-7 text-amber-700" />
                                        </div>
                                        <div>
                                            <p className="text-base sm:text-lg font-extrabold text-amber-900">
                                                Justificante sin aprobación vigente
                                            </p>
                                            <p className="text-xs sm:text-sm text-amber-800 font-medium mt-0.5 capitalize">
                                                Estado actual en sistema: {data.estado.replace('_', ' ')}
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Ficha de datos verificados */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50/80 p-5 rounded-2xl border border-gray-100">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <FileText className="w-3.5 h-3.5" /> Folio oficial
                                        </p>
                                        <p className="text-sm font-mono font-bold text-gray-900">{data.folio}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <User className="w-3.5 h-3.5" /> Estudiante
                                        </p>
                                        <p className="text-sm font-bold text-gray-900">{data.nombre_estudiante}</p>
                                        {data.codigo_estudiante && (
                                            <p className="text-xs text-gray-500 font-mono">Código: {data.codigo_estudiante}</p>
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <GraduationCap className="w-3.5 h-3.5" /> Carrera
                                        </p>
                                        <p className="text-sm font-semibold text-gray-800">{data.carrera || 'No especificada'}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <Tag className="w-3.5 h-3.5" /> Motivo
                                        </p>
                                        <p className="text-sm font-semibold text-gray-800">{formatMotivo(data.motivo)}</p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <Calendar className="w-3.5 h-3.5" /> Periodo de inasistencia justificado
                                        </p>
                                        <p className="text-sm font-bold text-gray-900">
                                            {formatDate(data.fecha_inicio)} al {formatDate(data.fecha_fin)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <Clock className="w-3.5 h-3.5" /> Fecha de solicitud
                                        </p>
                                        <p className="text-xs sm:text-sm font-medium text-gray-700">{formatDateTime(data.fecha_solicitud)}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                                            <CheckCircle2 className="w-3.5 h-3.5" /> Fecha de expedición
                                        </p>
                                        <p className="text-xs sm:text-sm font-medium text-gray-700">{formatDateTime(data.fecha_expedicion)}</p>
                                    </div>

                                    {data.coordinador && (
                                        <div className="sm:col-span-2 pt-2 border-t border-gray-200/70">
                                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                                                Autorizado por coordinación
                                            </p>
                                            <p className="text-sm font-bold text-gray-800">{data.coordinador}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
