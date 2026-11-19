import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, Calendar, Info, X, ShieldAlert, CheckCircle, File, Loader2, AlertTriangle, Clock, Eye } from 'lucide-react';
import api from '../../api/axios';
import SidebarStudent from '../../components/SidebarStudent';
import HeaderStudent from '../../components/HeaderStudent';
import { validateDeadline } from '../../utils/businessDays';

export default function NewRequestView() {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    // ── Estados ────────────────────────────────────────────────────────
    const [formData, setFormData] = useState({
        motivo: '',
        fecha_inicio: '',
        fecha_fin: '',
        justificacion: '',
        documento: null
    });
    const [isDragging, setIsDragging] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [showPdfPreview, setShowPdfPreview] = useState(false);
    const [pdfObjectUrl, setPdfObjectUrl] = useState(null);
    const [deadlineError, setDeadlineError] = useState(null);
    const [sundayError, setSundayError] = useState(null);

    // Fecha de hoy en formato YYYY-MM-DD (sv-SE produce YYYY-MM-DD de forma nativa)
    const today = new Date().toLocaleDateString('sv-SE');
    const isCompleteDate = (value) => /^(19|20)\d{2}-\d{2}-\d{2}$/.test(value);

    // ── Efectos ────────────────────────────────────────────────────────
    // Crear/revocar URL de objeto cuando cambia el documento
    useEffect(() => {
        if (formData.documento) {
            const url = URL.createObjectURL(formData.documento);
            setPdfObjectUrl(url);
            return () => URL.revokeObjectURL(url);
        } else {
            setPdfObjectUrl(null);
        }
    }, [formData.documento]);

    // Validar plazo de 5 días hábiles cada vez que cambia la fecha de fin
    useEffect(() => {
        if (isCompleteDate(formData.fecha_fin)) {
            setDeadlineError(validateDeadline(formData.fecha_fin));
        } else {
            setDeadlineError(null);
        }
    }, [formData.fecha_fin]);

    // ── Manejadores ────────────────────────────────────────────────────
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        // Bloquear domingos solo cuando la fecha tiene un año completo válido (1900-2099)
        // para no interrumpir al usuario mientras teclea el año manualmente.
        if (name === 'fecha_inicio' || name === 'fecha_fin') {
            if (value && isCompleteDate(value)) {
                if (new Date(value + 'T00:00:00').getDay() === 0) {
                    setSundayError(name);
                    setFormData(prev => ({ ...prev, [name]: '' }));
                    return;
                }
            }
            setSundayError(null);
        }
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleDateBlur = (e) => {
        const { name, value } = e.target;
        if (!value) return;
        if (!isCompleteDate(value)) {
            setFormData(prev => ({ ...prev, [name]: '' }));
            return;
        }
        if (new Date(value + 'T00:00:00').getDay() === 0) {
            setSundayError(name);
            setFormData(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            handleValidFile(e.target.files[0]);
        }
    };

    const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

    const handleValidFile = (file) => {
        if (file.type !== 'application/pdf') {
            alert('Formato no válido. Por favor, sube únicamente archivos PDF.');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        if (file.size > MAX_FILE_SIZE_BYTES) {
            alert('El archivo supera el tamaño máximo permitido de 5 MB.');
            if (fileInputRef.current) fileInputRef.current.value = '';
            return;
        }
        setFormData(prev => ({ ...prev, documento: file }));
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleValidFile(e.dataTransfer.files[0]);
        }
    };

    const removeFile = () => {
        setFormData(prev => ({ ...prev, documento: null }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isCompleteDate(formData.fecha_inicio) || !isCompleteDate(formData.fecha_fin)) {
            alert('Por favor ingresa fechas válidas con año completo (ej. 2026).');
            return;
        }

        if (formData.fecha_fin < formData.fecha_inicio) {
            alert('La fecha de fin no puede ser anterior a la fecha de inicio.');
            return;
        }
        
        if (!formData.documento) {
            alert('Debes adjuntar un documento PDF como evidencia para enviar la solicitud.');
            return;
        }
        
        setIsSubmitting(true);
        
        try {
            const payload = {
                motivo: formData.motivo,
                descripcion: formData.justificacion,
                fecha_inicio: new Date(formData.fecha_inicio).toISOString(),
                fecha_fin: new Date(formData.fecha_fin).toISOString()
            };
            
            // 1. Crear la solicitud base
            const response = await api.post('/solicitudes/', payload);
            const solicitudCreada = response.data;
            
            // 2. Si hay documento adjunto, subirlo
            if (formData.documento) {
                const fileData = new FormData();
                fileData.append('file', formData.documento);
                
                await api.post(`/solicitudes/${solicitudCreada.id}/evidencia`, fileData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }
            
            setFormData({ motivo: '', fecha_inicio: '', fecha_fin: '', justificacion: '', documento: null });
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            setShowModal(true);
        } catch (error) {
            console.error("Error al crear la solicitud:", error.response?.data || error);
            alert("Ocurrió un error al enviar la solicitud: " + JSON.stringify(error.response?.data || error.message));
        } finally {
            setIsSubmitting(false);
        }
    };


    return (
        <div className="flex h-screen bg-[#F8FAFC] font-sans transition-colors duration-500 overflow-hidden">
            <SidebarStudent />
            <div className="flex-1 flex flex-col relative z-10 w-full overflow-hidden">
                <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] rounded-full blur-[100px] opacity-20 pointer-events-none" style={{ backgroundColor: 'var(--rose-600)' }}></div>
                <div className="absolute bottom-[10%] right-[-10%] w-[600px] h-[600px] rounded-full blur-[120px] opacity-10 pointer-events-none mix-blend-multiply" style={{ backgroundColor: 'var(--rose-900)' }}></div>

                <HeaderStudent />

                <div className="flex-1 overflow-y-auto w-full p-4 sm:p-8 lg:p-10 z-10 relative custom-scrollbar pb-24 md:pb-8">
                    <div className="max-w-7xl mx-auto space-y-8">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-fade-in-up">
                            <div>
                                <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                                    Nueva solicitud
                                </h1>
                                <p className="text-gray-500 mt-2 text-sm sm:text-base font-medium flex items-center">
                                    <FileText className="w-4 h-4 mr-2 text-[var(--rose-700)]" />
                                    Completa el formulario de manera clara y adjunta la evidencia correspondiente en formato PDF.
                                </p>
                            </div>
                        </div>

                        <div className="w-full max-w-4xl mx-auto">
                        <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-xl shadow-rose-900/5 border border-white/60 p-8 md:p-12 relative overflow-hidden animate-fade-in-up delay-100">
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[var(--rose-500)] to-[var(--rose-800)]"></div>

                            {submitStatus === 'success' && (
                                <div className="mb-8 flex items-center gap-3 p-4 bg-green-50 border border-green-200 text-green-800 rounded-2xl">
                                    <CheckCircle className="text-green-600" />
                                    <span className="font-semibold text-lg">¡Solicitud enviada correctamente!</span>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-8">
                                <div className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-gray-600">
                                            <Info size={16} className="text-[var(--rose-700)]" />
                                            Motivo de solicitud
                                        </label>
                                        <div className="relative">
                                            <select 
                                                name="motivo"
                                                value={formData.motivo}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full appearance-none bg-gray-50/50 border border-gray-200 text-gray-800 text-base rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-[var(--rose-200)] focus:border-[var(--rose-500)] transition-all duration-300 font-medium"
                                            >
                                                <option value="" disabled>Selecciona un motivo...</option>
                                                <option value="enfermedad">Enfermedad</option>
                                                <option value="comision_academica">Comisión académica</option>
                                                <option value="fuerza_mayor">Fuerza mayor</option>
                                            </select>
                                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-5 text-gray-500">
                                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-3">
                                            <label className="flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-gray-600">
                                                <Calendar size={16} className="text-[var(--rose-700)]" />
                                                Fecha de inicio
                                            </label>
                                            <input 
                                                type="date" 
                                                name="fecha_inicio"
                                                value={formData.fecha_inicio}
                                                onChange={handleInputChange}
                                                onBlur={handleDateBlur}
                                                required
                                                className="w-full bg-gray-50/50 border border-gray-200 text-gray-800 text-base rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-[var(--rose-200)] focus:border-[var(--rose-500)] transition-all duration-300 font-medium"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-gray-600">
                                                <Calendar size={16} className="text-[var(--rose-700)]" />
                                                Fecha de fin
                                            </label>
                                            <input 
                                                type="date" 
                                                name="fecha_fin"
                                                value={formData.fecha_fin}
                                                onChange={handleInputChange}
                                                onBlur={handleDateBlur}
                                                min={isCompleteDate(formData.fecha_inicio) ? formData.fecha_inicio : undefined}
                                                required
                                                className="w-full bg-gray-50/50 border border-gray-200 text-gray-800 text-base rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-[var(--rose-200)] focus:border-[var(--rose-500)] transition-all duration-300 font-medium"
                                            />
                                        </div>
                                    </div>

                                    {/* Error: domingo seleccionado */}
                                    {sundayError && (
                                        <div className="flex items-center gap-3 p-4 rounded-2xl border bg-red-50 border-red-200 text-red-800 text-sm font-medium">
                                            <AlertTriangle size={18} className="text-red-600 shrink-0" />
                                            <p>
                                                <strong>Día no válido:</strong> No puedes seleccionar un domingo como fecha de{' '}
                                                {sundayError === 'fecha_inicio' ? 'inicio' : 'fin'}. Por favor elige un día hábil.
                                            </p>
                                        </div>
                                    )}

                                    {/* Advertencia de plazo */}
                                    {deadlineError && (
                                        <div className={`flex items-start gap-3 p-4 rounded-2xl border text-sm font-medium ${
                                            deadlineError.valid
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                                : 'bg-red-50 border-red-200 text-red-800'
                                        }`}>
                                            {deadlineError.valid ? (
                                                <Clock size={18} className="text-emerald-600 mt-0.5 shrink-0" />
                                            ) : (
                                                <AlertTriangle size={18} className="text-red-600 mt-0.5 shrink-0" />
                                            )}
                                            <div>
                                                {deadlineError.valid ? (
                                                    <>
                                                        <p className="font-bold">Plazo vigente ✓</p>
                                                        <p className="mt-0.5 text-emerald-700">
                                                            Tienes hasta el <strong>{deadlineError.deadline.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong> para enviar tu solicitud
                                                            ({deadlineError.businessDaysElapsed} día{deadlineError.businessDaysElapsed !== 1 ? 's' : ''} hábil{deadlineError.businessDaysElapsed !== 1 ? 'es' : ''} transcurrido{deadlineError.businessDaysElapsed !== 1 ? 's' : ''} de 5).
                                                        </p>
                                                    </>
                                                ) : (
                                                    <>
                                                        <p className="font-bold">Plazo vencido — No se puede enviar</p>
                                                        <p className="mt-0.5 text-red-700">
                                                            Han transcurrido <strong>{deadlineError.businessDaysElapsed} días hábiles</strong> desde que reanudaste actividades.
                                                            El plazo máximo de 5 días hábiles venció el <strong>{deadlineError.deadline.toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong>.
                                                        </p>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="space-y-3">
                                    <label className="flex items-center gap-2 text-sm uppercase tracking-widest font-bold text-gray-600">
                                        <FileText size={16} className="text-[var(--rose-700)]" />
                                        Justificación detallada
                                    </label>
                                    <textarea 
                                        name="justificacion"
                                        value={formData.justificacion}
                                        onChange={handleInputChange}
                                        required
                                        rows="4"
                                        placeholder="Describe a detalle el motivo de tu solicitud. Por favor sé claro y conciso."
                                        className="w-full bg-gray-50/50 border border-gray-200 text-gray-800 text-base rounded-2xl px-5 py-4 focus:outline-none focus:ring-4 focus:ring-[var(--rose-200)] focus:border-[var(--rose-500)] transition-all duration-300 font-medium resize-none shadow-inner"
                                    ></textarea>
                                </div>

                                <div className="space-y-3">
                                    <label className="flex items-center justify-between text-sm uppercase tracking-widest font-bold text-gray-600">
                                        <span className="flex items-center gap-2">
                                            <ShieldAlert size={16} className="text-[var(--rose-700)]" />
                                            Evidencia documental (solo PDF)
                                        </span>
                                    </label>
                                    
                                    {!formData.documento ? (
                                        <div 
                                            className={`relative flex flex-col items-center justify-center p-12 border-2 border-dashed rounded-3xl transition-all duration-300 group cursor-pointer
                                                ${isDragging ? 'border-[var(--rose-500)] bg-[var(--rose-50)] scale-[0.99]' : 'border-gray-300 bg-gray-50/30 hover:bg-white hover:border-[var(--rose-400)]'}
                                            `}
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            onClick={() => fileInputRef.current?.click()}
                                        >
                                            <input 
                                                type="file" 
                                                ref={fileInputRef}
                                                onChange={handleFileChange}
                                                accept=".pdf,application/pdf" 
                                                className="hidden" 
                                            />
                                            
                                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 transition-transform duration-500 group-hover:-translate-y-2
                                                ${isDragging ? 'bg-[var(--rose-200)] text-[var(--rose-700)]' : 'bg-rose-100 text-[var(--rose-600)]'}
                                            `}>
                                                <UploadCloud size={40} strokeWidth={1.5} />
                                            </div>
                                            
                                            <h4 className="text-xl font-bold text-gray-800 mb-2">Haz clic para subir o arrastra tu archivo</h4>
                                            <p className="text-gray-500 font-medium pb-2">Tamaño máximo permitido: 5MB.</p>
                                        </div>
                                    ) : (
                                        <div className="bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 group">
                                            <div className="flex items-center gap-4 w-full overflow-hidden">
                                                <div className="w-14 h-14 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center shrink-0">
                                                    <File size={28} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-bold text-gray-800 text-lg truncate">{formData.documento.name}</p>
                                                    <p className="text-gray-500 font-medium text-sm">
                                                        {(formData.documento.size / (1024 * 1024)).toFixed(2)} MB • PDF Document
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex shrink-0 gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPdfPreview(true)}
                                                    className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-[var(--rose-700)] bg-rose-50 hover:bg-rose-100 transition-colors border border-rose-100"
                                                >
                                                    <Eye size={18} />
                                                    Vista previa
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={removeFile}
                                                    className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-red-600 bg-red-50 hover:bg-red-100 hover:text-red-700 transition-colors border border-red-100"
                                                >
                                                    <X size={18} />
                                                    Quitar
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="pt-6 mt-8 border-t border-gray-100 flex justify-end">
                                    <button 
                                        type="submit" 
                                        disabled={isSubmitting || !formData.motivo || !formData.fecha_inicio || !formData.fecha_fin || !formData.justificacion || !formData.documento || (deadlineError && !deadlineError.valid)}
                                        className={`relative overflow-hidden px-10 py-4 rounded-2xl font-bold text-lg transition-all shadow-lg flex items-center gap-3
                                            ${(isSubmitting || !formData.motivo || !formData.fecha_inicio || !formData.fecha_fin || !formData.justificacion || !formData.documento || (deadlineError && !deadlineError.valid)) 
                                                ? 'bg-gray-300 text-gray-500 shadow-none cursor-not-allowed' 
                                                : 'bg-gradient-to-r from-[var(--rose-400)] to-[var(--rose-700)] text-white hover:shadow-md hover:-translate-y-1 hover:brightness-110 active:scale-95'
                                            }`}
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <Loader2 size={24} className="animate-spin" />
                                                Procesando...
                                            </>
                                        ) : (
                                            <>
                                                Enviar solicitud
                                                <CheckCircle size={24} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal de éxito y redirección interactiva */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Overlay de fondo difuminado */}
                    <div 
                        className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
                        onClick={() => setShowModal(false)}
                    />
                    
                    {/* Contenedor del Modal */}
                    <div className="bg-white/95 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/60 p-8 md:p-10 max-w-md w-full relative z-10 transform scale-100 transition-all duration-300 animate-in fade-in zoom-in-95">
                        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[var(--rose-400)] to-[var(--rose-700)] rounded-t-[2rem]"></div>
                        
                        <div className="flex flex-col items-center text-center space-y-6">
                            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shrink-0 border border-emerald-100 shadow-inner">
                                <CheckCircle size={36} />
                            </div>
                            
                            <div className="space-y-2">
                                <h3 className="text-2xl font-extrabold tracking-tight text-gray-900">
                                    ¡Solicitud enviada!
                                </h3>
                                <p className="text-gray-500 font-medium leading-relaxed">
                                    Tu solicitud de justificante ha sido registrada de manera exitosa en el sistema. ¿Qué deseas hacer ahora?
                                </p>
                            </div>
                            
                            <div className="w-full space-y-3 pt-2">
                                <button
                                    onClick={() => {
                                        setShowModal(false);
                                        navigate('/my-requests');
                                    }}
                                    className="w-full bg-gradient-to-r from-[var(--rose-400)] to-[var(--rose-700)] text-white hover:shadow-md hover:brightness-110 active:scale-[0.98] transition-all duration-200 px-6 py-4 rounded-2xl font-bold text-base shadow-lg flex items-center justify-center gap-2"
                                >
                                    Ir a mis solicitudes
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="w-full bg-gradient-to-r from-[var(--rose-400)] to-[var(--rose-700)] text-white hover:shadow-md hover:brightness-110 active:scale-[0.98] transition-all duration-200 px-6 py-4 rounded-2xl font-bold text-base shadow-lg flex items-center justify-center gap-2"
                                >
                                    Quedarse aquí
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal de vista previa del PDF */}
            {showPdfPreview && pdfObjectUrl && (
                <div className="fixed inset-0 z-50 flex flex-col">
                    <div
                        className="absolute inset-0 bg-gray-900/70 backdrop-blur-sm"
                        onClick={() => setShowPdfPreview(false)}
                    />
                    <div className="relative z-10 flex flex-col w-full h-full max-w-5xl mx-auto my-6 px-4">
                        <div className="flex items-center justify-between bg-white rounded-t-2xl px-6 py-3 shadow-lg border-b border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-rose-100 text-[var(--rose-700)] rounded-xl flex items-center justify-center">
                                    <File size={18} />
                                </div>
                                <div>
                                    <p className="font-bold text-gray-800 text-sm leading-tight truncate max-w-[280px] sm:max-w-md">
                                        {formData.documento?.name}
                                    </p>
                                    <p className="text-xs text-gray-400 font-medium">
                                        {formData.documento ? (formData.documento.size / (1024 * 1024)).toFixed(2) : '—'} MB • Vista previa
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowPdfPreview(false)}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors text-sm"
                            >
                                <X size={16} />
                                Cerrar
                            </button>
                        </div>
                        <div className="flex-1 bg-gray-100 rounded-b-2xl overflow-hidden shadow-2xl">
                            <iframe
                                src={pdfObjectUrl}
                                title="Vista previa del documento"
                                className="w-full h-full border-0"
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}