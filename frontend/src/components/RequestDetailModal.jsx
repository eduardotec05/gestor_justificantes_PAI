import React from 'react';
import { Calendar, Tag, FileText, Download, X, CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { formatDate } from '../utils/dateFormatter';
import { resolveAssetUrl } from '../api/axios';

export const getStatusStyle = (estado) => {
    switch (estado) {
        case 'aprobado': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
        case 'rechazado': return 'bg-red-50 text-red-700 border-red-200';
        case 'pendiente': return 'bg-amber-50 text-amber-700 border-amber-200';
        case 'requiere_cambios': return 'bg-blue-50 text-blue-700 border-blue-200';
        default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
};

export const getStatusIcon = (estado) => {
    switch (estado) {
        case 'aprobado': return <CheckCircle className="w-3.5 h-3.5" />;
        case 'rechazado': return <XCircle className="w-3.5 h-3.5" />;
        case 'pendiente': return <Clock className="w-3.5 h-3.5" />;
        case 'requiere_cambios': return <AlertCircle className="w-3.5 h-3.5" />;
        default: return null;
    }
};

export default function RequestDetailModal({ isOpen, isClosing, request, onClose }) {
    if (!isOpen || !request) return null;

    const ultimoComentario = request.historial_estados
        ?.filter(h => h.comentario && h.accion !== 'creación')
        .pop();

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm ${isClosing ? 'animate-overlay-out' : 'animate-overlay'}`}
            onClick={onClose}
        >
            <div
                className={`bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col ${isClosing ? 'animate-modal-out' : 'animate-modal-pop'}`}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header del Modal */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100 bg-white">
                    <div>
                        <h3 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                            Detalles de justificante
                            <span className={`px-2.5 py-0.5 ml-2 rounded-full text-xs font-bold border capitalize ${getStatusStyle(request.estado)}`}>
                                {request.estado.replace('_', ' ')}
                            </span>
                        </h3>
                        <p className="text-sm text-gray-500 font-medium mt-0.5">
                            Folio: {request.folio}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-2 rounded-full text-gray-400 hover:text-[var(--rose-700)] hover:bg-rose-50 transition-all duration-200 hover:rotate-90"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Body del Modal */}
                <div className="p-6 space-y-6 flex-1 overflow-y-auto max-h-[70vh]">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-6">
                        <div className="col-span-2 sm:col-span-1">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5" />Fecha inicio - fin
                            </p>
                            <p className="text-base font-bold text-gray-900">
                                {formatDate(request.fecha_inicio)} al {formatDate(request.fecha_fin)}
                            </p>
                        </div>
                        <div className="col-span-2 sm:col-span-1">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1 flex items-center gap-1">
                                <Tag className="w-3.5 h-3.5" />Motivo declarado
                            </p>
                            <p className="text-base font-semibold text-gray-800 capitalize">{request.motivo.replace('_', ' ')}</p>
                        </div>

                        <div className="col-span-2">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Motivos y descripción</p>
                            <div className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-sm text-gray-700 leading-relaxed min-h-[60px]">
                                {request.descripcion}
                            </div>
                        </div>
                    </div>

                    {/* Documento Adjunto */}
                    {request.evidencias && request.evidencias.length > 0 ? (
                        <div className="pt-2">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Evidencia adjunta</p>
                            <div className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-2xl group transition-all hover:shadow-md">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center shadow-sm">
                                        <FileText className="w-6 h-6 text-[var(--rose-600)]" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-gray-900 line-clamp-1 group-hover:text-[var(--rose-700)] transition-colors">
                                            {request.evidencias[0].nombre_original}
                                        </p>
                                        <p className="text-xs text-gray-500 font-medium mt-0.5">
                                            Subido el {formatDate(request.evidencias[0].fecha_subida)}
                                        </p>
                                    </div>
                                </div>
                                <a
                                    href={resolveAssetUrl(request.evidencias[0].ruta_imagen)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-2 sm:px-4 sm:py-2.5 rounded-xl bg-gray-50 border border-gray-200 text-gray-700 hover:text-[var(--rose-700)] hover:bg-white transition-all flex items-center gap-2 shadow-sm font-semibold text-sm"
                                    title="Descargar o ver archivo"
                                >
                                    <Download className="w-4 h-4" />
                                    <span className="hidden sm:inline">Ver / Descargar</span>
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div className="pt-2">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Evidencia adjunta</p>
                            <p className="text-sm text-gray-500 italic bg-gray-50 p-4 rounded-xl border border-gray-100">
                                No se adjuntaron evidencias a esta solicitud.
                            </p>
                        </div>
                    )}

                    {/* Contestación del Coordinador */}
                    {ultimoComentario && (
                        <div className="pt-2">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Resolución de coordinación</p>
                            <div className={`p-4 rounded-xl border flex gap-3 text-sm leading-relaxed ${
                                request.estado === 'aprobado'
                                    ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                                    : request.estado === 'rechazado'
                                        ? 'bg-red-50 border-red-100 text-red-800'
                                        : 'bg-blue-50 border-blue-100 text-blue-800'
                            }`}>
                                <div className="mt-0.5 shrink-0">
                                    {getStatusIcon(request.estado)}
                                </div>
                                <p className="font-medium">
                                    "{ultimoComentario.comentario}"
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer del Modal */}
                <div className="px-6 py-5 border-t border-gray-100 bg-gray-50 flex justify-end gap-3 rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 rounded-xl bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 font-semibold text-sm shadow-sm transition-all duration-200 hover:scale-105 active:scale-95"
                    >
                        Cerrar detalles
                    </button>
                    {request.estado === 'aprobado' && request.archivo_generado && (
                        <a
                            href={resolveAssetUrl(request.archivo_generado.ruta_archivo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-5 py-2.5 rounded-xl bg-[var(--rose-700)] hover:bg-[var(--rose-800)] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all duration-200 hover:scale-105 active:scale-95 flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
                            Descargar constancia oficial
                        </a>
                    )}
                </div>
            </div>
        </div>
    );
}
