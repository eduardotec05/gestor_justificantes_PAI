import React, { useState, useEffect } from 'react';
import { Lock, User, Mail, GraduationCap, Eye, EyeOff, ShieldCheck, ArrowLeft, RefreshCw } from 'lucide-react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logoCUAltos from '../../assets/logo-cualtos.png';
import logoSIJAF from '../../assets/logo-sijaf.png';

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }
    
    // Validación básica de contraseña (min 8, 1 mayúscula, 1 número)
    if (formData.password.length < 8 || !/[A-Z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.');
      return;
    }

    setLoading(true);

    const payload = {
      codigo_estudiante: formData.codigo_estudiante,
      nombre: formData.nombre,
      apellidos: formData.apellidos,
      email: formData.email,
      password: formData.password,
      rol: 'estudiante', // Solo estudiantes se registran por aquí
    };

    if (formData.carrera) {
      payload.carrera = formData.carrera;
    }

    const result = await registerUser(payload);
    
    if (result.success) {
      setPendingEmail(result.email || formData.email);
      setDevCode(result.devCode || null);
      setInfoMessage(result.message || 'Hemos enviado un código de verificación a tu correo.');
      setVerificationCode('');
      setResendCooldown(60);
      setStep('verify');
    } else {
      setError(result.message || "Error al registrar el usuario");
    }
    
    setLoading(false);
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    if (!/^\d{6}$/.test(verificationCode.trim())) {
      setError('Ingresa el código de verificación de 6 dígitos.');
      return;
    }

    setLoading(true);
    const result = await verifyRegistration(pendingEmail, verificationCode.trim());
    if (result.success) {
      navigate('/home-student');
    } else {
      setError(result.message || 'Código de verificación inválido.');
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
      setInfoMessage(result.message || 'Se ha enviado un nuevo código a tu correo.');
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

      <div className="w-full max-w-md relative z-10 my-8">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20 mx-4 md:mx-0 animate-fade-in-up">
          
          {/* Fondo */}
          <div className="p-6 md:p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
            <div className="relative z-10">
              {/* Logos */}
              <div className="flex justify-between items-center w-full mb-6 md:mb-8">
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-[50px] md:h-[65px] object-contain mix-blend-multiply" />
                <img src={logoSIJAF} alt="SIJAF Logo" className="h-[70px] md:h-[90px] object-contain mix-blend-multiply" />
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold mb-2 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                {step === 'verify' ? 'Verifica tu correo' : 'Crear cuenta'}
              </h1>
              
              {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm font-semibold border border-red-200">
                  {error}
                </div>
              )}

              {infoMessage && !error && (
                <div className="mt-4 p-3 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-semibold border border-emerald-200">
                  {infoMessage}
                </div>
              )}
            </div>
          </div>

          <div className="px-8 pb-8 pt-2">
            {step === 'verify' ? (
              <form onSubmit={handleVerifyCode} className="space-y-5">
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 flex items-center justify-center border border-rose-100">
                    <ShieldCheck size={28} style={{ color: 'var(--rose-700)' }} />
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Ingresa el código de 6 dígitos que enviamos a{' '}
                    <span className="font-bold text-gray-900 break-all">{pendingEmail}</span>.
                  </p>
                </div>

                {devCode && (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-center text-xs text-amber-800 font-medium">
                    Modo desarrollo (sin SMTP): tu código es{' '}
                    <span className="font-mono font-bold text-sm tracking-widest">{devCode}</span>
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
                    className="w-full px-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300 text-center text-2xl font-mono font-bold tracking-[0.5em]"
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
                  {loading ? 'Verificando...' : 'Verificar y crear cuenta'}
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
                    className="flex items-center gap-1 font-semibold text-gray-500 hover:text-gray-800 transition-colors"
                  >
                    <ArrowLeft size={15} />
                    Cambiar datos
                  </button>

                  <button
                    type="button"
                    onClick={handleResendCode}
                    disabled={resendCooldown > 0 || loading}
                    className="flex items-center gap-1.5 font-bold hover:underline disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed transition-colors"
                    style={{ color: 'var(--rose-700)' }}
                  >
                    <RefreshCw size={14} />
                    {resendCooldown > 0 ? `Reenviar en ${resendCooldown}s` : 'Reenviar código'}
                  </button>
                </div>
              </form>
            ) : (
            <form onSubmit={handleRegister} className="space-y-4">

              {/* Código */}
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
                    className="w-full pl-11 pr-4 py-3 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                    placeholder="Ej. 220877073"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Nombre */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Nombre(s) *
                  </label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                    placeholder="Juan"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    required
                  />
                </div>

                {/* Apellidos */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Apellidos *
                  </label>
                  <input
                    type="text"
                    name="apellidos"
                    value={formData.apellidos}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                    placeholder="García"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                  Correo electrónico *
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                    placeholder="correo@alumnos.udg.mx"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    required
                  />
                </div>
              </div>

              {/* Carrera */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                  Carrera
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <GraduationCap size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                  <select
                    name="carrera"
                    value={formData.carrera}
                    onChange={handleChange}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border-2 outline-none transition-all duration-300 appearance-none cursor-pointer"
                    style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: formData.carrera ? 'var(--rose-900)' : 'var(--rose-900)', opacity: formData.carrera ? 1 : 0.7 }}
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; e.target.style.opacity = 1; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; if(!formData.carrera) e.target.style.opacity = 0.7; }}
                    required
                  >
                    <option value="" disabled>Selecciona tu carrera</option>
                    <option value="Licenciatura en Abogado">Licenciatura en Abogado</option>
                    <option value="Licenciatura en Administración">Licenciatura en Administración</option>
                    <option value="Licenciatura en Cirujano Dentista">Licenciatura en Cirujano Dentista</option>
                    <option value="Licenciatura en Contaduría Pública">Licenciatura en Contaduría Pública</option>
                    <option value="Licenciatura en Enfermería">Licenciatura en Enfermería</option>
                    <option value="Licenciatura en Medicina Veterinaria y Zootecnia">Licenciatura en Medicina Veterinaria y Zootecnia</option>
                    <option value="Licenciatura en Médico Cirujano y Partero">Licenciatura en Médico Cirujano y Partero</option>
                    <option value="Licenciatura en Negocios Internacionales">Licenciatura en Negocios Internacionales</option>
                    <option value="Licenciatura en Nutrición">Licenciatura en Nutrición</option>
                    <option value="Licenciatura en Psicología">Licenciatura en Psicología</option>
                    <option value="Licenciatura en Químico Farmacéutico Biólogo">Licenciatura en Químico Farmacéutico Biólogo</option>
                    <option value="Ingeniería Agroindustrial">Ingeniería Agroindustrial</option>
                    <option value="Ingeniería en Computación">Ingeniería en Computación</option>
                    <option value="Ingeniería en Sistemas Pecuarios">Ingeniería en Sistemas Pecuarios</option>
                  </select>
                  <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                    <svg className="w-4 h-4 text-[var(--rose-700)] opacity-70" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              {/* Contraseñas */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Contraseña *
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock size={16} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full pl-9 pr-8 py-3 rounded-xl border-2 outline-none transition-all duration-300 text-sm"
                      style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                      placeholder="Mínimo 8 caract."
                      onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center transition-opacity"
                      style={{ color: 'var(--rose-700)', opacity: 0.7 }}
                      onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                      onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Confirmar *
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock size={16} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="w-full pl-9 pr-8 py-3 rounded-xl border-2 outline-none transition-all duration-300 text-sm"
                      style={{ backgroundColor: 'rgba(223, 217, 216, 0.4)', borderColor: 'transparent', color: 'var(--rose-900)' }}
                      placeholder="Repetir contr."
                      onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                      onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute inset-y-0 right-0 pr-2.5 flex items-center transition-opacity"
                      style={{ color: 'var(--rose-700)', opacity: 0.7 }}
                      onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                      onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
              </div>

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
                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(100, 36, 47, 0.2)';
                  }
                }}
                onMouseOut={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                  }
                }}
              >
                {loading ? 'Registrando...' : 'Registrar cuenta'}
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
