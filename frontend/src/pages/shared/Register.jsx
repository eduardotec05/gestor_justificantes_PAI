import React, { useState, useEffect } from 'react';
import { Lock, User, Mail, GraduationCap, Eye, EyeOff, ShieldCheck, ArrowLeft, RefreshCw, AlertCircle, Info } from 'lucide-react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import CustomSelect from '../../components/CustomSelect';
import logoCUAltos from '../../assets/logo-cualtos.png';
import logoSIJAF from '../../assets/logo-sijaf.png';

const CARRERAS_CUALTOS = [
  'Licenciatura en Abogado',
  'Licenciatura en Administración',
  'Licenciatura en Cirujano Dentista',
  'Licenciatura en Contaduría Pública',
  'Licenciatura en Enfermería',
  'Licenciatura en Medicina Veterinaria y Zootecnia',
  'Licenciatura en Médico Cirujano y Partero',
  'Licenciatura en Negocios Internacionales',
  'Licenciatura en Nutrición',
  'Licenciatura en Psicología',
  'Licenciatura en Químico Farmacéutico Biólogo',
  'Ingeniería Agroindustrial',
  'Ingeniería en Computación',
  'Ingeniería en Sistemas Pecuarios',
];

export default function Register() {
  const navigate = useNavigate();
  const { registerUser, verifyRegistration, resendVerificationCode, user } = useAuth();
  
  const [formData, setFormData] = useState({
    codigo_estudiante: '',
    nombre: '',
    apellidos: '',
    email: '',
    carrera: '',
    password: '',
    confirmPassword: '',
  });
  
  const [step, setStep] = useState('form'); // 'form' | 'verify'
  const [verificationCode, setVerificationCode] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');
  const [devCode, setDevCode] = useState(null);
  const [infoMessage, setInfoMessage] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  const [error, setError] = useState('');
  const [emailWarning, setEmailWarning] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Redirigir automáticamente si ya está logueado
  if (user) {
    return <Navigate to={user.rol === 'estudiante' ? '/home-student' : '/home-coord'} replace />;
  }

  const isInstitutionalEmail = (email) => {
    const trimmed = (email || '').trim().toLowerCase();
    const domain = trimmed.split('@')[1] || '';
    return (
      domain === 'udg.mx' ||
      domain.endsWith('.udg.mx')
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === 'email') {
      if (value && value.includes('@')) {
        if (!isInstitutionalEmail(value)) {
          setEmailWarning('Ingresa un correo institucional válido (@alumnos.udg.mx o @cualtos.udg.mx).');
        } else {
          setEmailWarning('');
        }
      } else {
        setEmailWarning('');
      }
    }
  };

  const handleCareerChange = (careerValue) => {
    setFormData((prev) => ({
      ...prev,
      carrera: careerValue,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    // Validación de correo institucional
    if (!isInstitutionalEmail(formData.email)) {
      setError('Debes ingresar tu correo institucional de la UdeG (ej. usuario@alumnos.udg.mx).');
      return;
    }

    if (!formData.carrera) {
      setError('Por favor selecciona tu carrera institucional.');
      return;
    }
    
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    
    // Validación de seguridad de contraseña (min 8, 1 mayúscula, 1 número)
    if (formData.password.length < 8 || !/[A-Z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
      setError('La contraseña debe tener al menos 8 caracteres, una letra mayúscula y un número.');
      return;
    }

    setLoading(true);

    const payload = {
      codigo_estudiante: formData.codigo_estudiante.trim(),
      nombre: formData.nombre.trim(),
      apellidos: formData.apellidos.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
      rol: 'estudiante',
      carrera: formData.carrera,
    };

    const result = await registerUser(payload);
    
    if (result.success) {
      setPendingEmail(result.email || formData.email.trim().toLowerCase());
      setDevCode(result.devCode || null);
      setInfoMessage(result.message || 'Hemos enviado un código de verificación de 6 dígitos a tu correo institucional.');
      setVerificationCode('');
      setResendCooldown(60);
      setStep('verify');
    } else {
      setError(result.message || 'Error al registrar el usuario.');
    }
    
    setLoading(false);
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!/^\d{6}$/.test(verificationCode.trim())) {
      setError('Ingresa el código numérico de 6 dígitos.');
      return;
    }

    setLoading(true);
    const result = await verifyRegistration(pendingEmail, verificationCode.trim());
    if (result.success) {
      navigate('/home-student');
    } else {
      setError(result.message || 'Código de verificación inválido o expirado.');
    }
    setLoading(false);
  };

  const handleResendCode = async () => {
    if (resendCooldown > 0 || loading) return;
    setError('');
    setInfoMessage('');
    setLoading(true);
    const result = await resendVerificationCode(pendingEmail);
    if (result.success) {
      setDevCode(result.devCode || null);
      setInfoMessage(result.message || 'Se ha enviado un nuevo código a tu correo institucional.');
      setResendCooldown(60);
    } else {
      setError(result.message || 'No se pudo reenviar el código.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 overflow-hidden relative" style={{ backgroundColor: 'var(--bg-main)' }}>
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-3xl opacity-40 mix-blend-multiply pointer-events-none" style={{ backgroundColor: 'var(--rose-400)' }}></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-3xl opacity-30 mix-blend-multiply pointer-events-none" style={{ backgroundColor: 'var(--rose-900)' }}></div>

      <div className={`w-full ${step === 'verify' ? 'max-w-md' : 'max-w-xl md:max-w-2xl'} relative z-10 my-8 transition-all duration-300`}>
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20 mx-2 sm:mx-0 animate-fade-in-up">
          
          {/* Encabezado con logos institucionales */}
          <div className="p-6 md:p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center w-full mb-4 md:mb-6">
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-[50px] md:h-[65px] object-contain mix-blend-multiply" />
                <img src={logoSIJAF} alt="SIJAF Logo" className="h-[70px] md:h-[90px] object-contain mix-blend-multiply" />
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold mb-1 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                {step === 'verify' ? 'Verifica tu correo' : 'Crear cuenta'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 font-medium">
                {step === 'verify'
                  ? 'Completa la validación en dos pasos para activar tu cuenta'
                  : 'Registro exclusivo para estudiantes de la comunidad CUAltos UdeG'}
              </p>
              
              {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-xl text-sm font-semibold border border-red-200 flex items-center gap-2 text-left">
                  <AlertCircle size={18} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {infoMessage && !error && (
                <div className="mt-4 p-3 bg-emerald-50 text-emerald-700 rounded-xl text-sm font-semibold border border-emerald-200 text-left">
                  {infoMessage}
                </div>
              )}
            </div>
          </div>

          <div className="px-6 sm:px-8 pb-8 pt-2">
            {step === 'verify' ? (
              /* PASO 2: Verificación de código 2FA */
              <form onSubmit={handleVerifyCode} className="space-y-5">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 mx-auto rounded-2xl bg-orange-50 flex items-center justify-center border border-orange-100 shadow-sm">
                    <ShieldCheck size={32} style={{ color: 'var(--rose-700)' }} />
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed max-w-sm mx-auto">
                    Hemos enviado un código de verificación de 6 dígitos a tu correo institucional:
                    <span className="block font-bold text-gray-900 mt-1 break-all">{pendingEmail}</span>
                  </p>
                </div>

                {devCode && (
                  <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-center text-xs text-amber-800 font-medium space-y-1">
                    <p className="font-semibold flex items-center justify-center gap-1.5 text-amber-900">
                      <Info size={14} /> Modo desarrollo / Sin SMTP configurado:
                    </p>
                    <p>Tu código de verificación es:</p>
                    <span className="inline-block font-mono font-bold text-base tracking-widest text-[var(--rose-700)] bg-white px-3 py-1 rounded-lg border border-amber-300">
                      {devCode}
                    </span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-sm font-bold block text-center" style={{ color: 'var(--rose-900)' }}>
                    Código de verificación
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="w-full px-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300 text-center text-2xl font-mono font-bold tracking-[0.4em]"
                    style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                    placeholder="000000"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    autoFocus
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || verificationCode.length !== 6}
                  className="w-full py-4 rounded-xl font-bold text-white shadow-md transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{ backgroundColor: 'var(--rose-700)' }}
                >
                  {loading ? 'Verificando...' : 'Verificar y activar cuenta'}
                </button>

                <div className="flex items-center justify-between pt-2 text-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('form');
                      setError('');
                      setInfoMessage('');
                      setDevCode(null);
                    }}
                    className="flex items-center gap-1 font-semibold text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                  >
                    <ArrowLeft size={15} />
                    Cambiar datos
                  </button>

                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resendCooldown > 0 || loading}
                    className="flex items-center gap-1.5 font-bold hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed transition-colors cursor-pointer"
                    style={{ color: 'var(--rose-700)' }}
                  >
                    <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                    {resendCooldown > 0 ? `Reenviar en ${resendCooldown}s` : 'Reenviar código'}
                  </button>
                </div>
              </form>
            ) : (
              /* PASO 1: Formulario con campos cómodos y select personalizado */
              <form onSubmit={handleRegister} className="space-y-4">

                {/* Código de estudiante */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Código de estudiante *
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type="text"
                      name="codigo_estudiante"
                      value={formData.codigo_estudiante}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                      style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                      placeholder="Ej. 220877073"
                      onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                      required
                    />
                  </div>
                </div>

                {/* Nombre(s) y Apellidos en dos columnas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                      Nombre(s) *
                    </label>
                    <input
                      type="text"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                      style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                      placeholder="Ej. Carlos"
                      onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                      Apellidos *
                    </label>
                    <input
                      type="text"
                      name="apellidos"
                      value={formData.apellidos}
                      onChange={handleChange}
                      className="w-full px-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                      style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                      placeholder="Ej. Gómez Hernández"
                      onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                      required
                    />
                  </div>
                </div>

                {/* Correo institucional */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-sm font-bold block" style={{ color: 'var(--rose-900)' }}>
                      Correo institucional UdeG *
                    </label>
                    <span className="text-[11px] font-semibold text-gray-500">
                      @alumnos.udg.mx
                    </span>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                      style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: emailWarning ? '#F59E0B' : 'transparent', color: 'var(--rose-900)' }}
                      placeholder="ejemplo@alumnos.udg.mx"
                      onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                      onBlur={(e) => { e.target.style.borderColor = emailWarning ? '#F59E0B' : 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                      required
                    />
                  </div>
                  {emailWarning && (
                    <p className="text-xs text-amber-700 font-semibold ml-1 flex items-center gap-1 mt-1">
                      <Info size={13} className="shrink-0" /> {emailWarning}
                    </p>
                  )}
                </div>

                {/* Carrera con CustomSelect */}
                <CustomSelect
                  label="Carrera institucional"
                  placeholder="Selecciona tu carrera en CUAltos"
                  icon={GraduationCap}
                  options={CARRERAS_CUALTOS}
                  value={formData.carrera}
                  onChange={handleCareerChange}
                  required
                />

                {/* Contraseña y Confirmación en dos columnas */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                      Contraseña *
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock size={17} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="w-full pl-10 pr-9 py-3.5 rounded-xl border-2 outline-none transition-all duration-300 text-sm"
                        style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                        placeholder="Mínimo 8 caracteres"
                        onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center transition-opacity cursor-pointer"
                        style={{ color: 'var(--rose-700)', opacity: 0.7 }}
                        onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                        onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                      Confirmar contraseña *
                    </label>
                    <div className="relative group">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock size={17} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                      </div>
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="w-full pl-10 pr-9 py-3.5 rounded-xl border-2 outline-none transition-all duration-300 text-sm"
                        style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                        placeholder="Repetir contraseña"
                        onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                        onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center transition-opacity cursor-pointer"
                        style={{ color: 'var(--rose-700)', opacity: 0.7 }}
                        onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                        onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <p className="text-[11px] text-gray-500 ml-1">
                  * La contraseña debe incluir al menos 8 caracteres, una letra mayúscula y un número.
                </p>

                {/* Botón Principal */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-xl font-bold text-white shadow-md transition-all mt-4 cursor-pointer disabled:opacity-70"
                  style={{
                    backgroundColor: 'var(--rose-700)',
                    transform: 'translateY(0)',
                  }}
                  onMouseOver={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(205, 87, 0, 0.25)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                    }
                  }}
                >
                  {loading ? 'Enviando código de verificación...' : 'Registrar y verificar cuenta'}
                </button>
                
                <div className="text-center mt-4">
                  <span className="text-sm font-medium" style={{ color: 'var(--rose-900)' }}>
                    ¿Ya tienes cuenta?{' '}
                  </span>
                  <Link to="/login" className="text-sm font-bold hover:underline transition-all" style={{ color: 'var(--rose-700)' }}>
                    Inicia sesión aquí
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
