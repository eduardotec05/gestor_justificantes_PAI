import React, { useState } from 'react';
import { Lock, User, Eye, EyeOff } from 'lucide-react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import logoCUAltos from '../../assets/logo-cualtos.png';
import logoSIJAF from '../../assets/logo-sijaf.png';

export default function Login() {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Redirigir automáticamente si ya está logueado
  if (user) {
    if (user.rol === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    }
    return <Navigate to={user.rol === 'estudiante' ? '/home-student' : '/home-coord'} replace />;
  }

  {/* Saludo dinámico */ }
  const getGreeting = () => {
    const hora = new Date().getHours();
    if (hora < 12) return 'Buenos días';
    if (hora < 19) return 'Buenas tardes';
    return 'Buenas noches';
  }

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(codigo, password);
    
    if (result.success) {
      if (result.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (result.role === 'estudiante') {
        navigate('/home-student');
      } else {
        navigate('/home-coord');
      }
    } else {
      setError(result.message || "Credenciales incorrectas");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 overflow-hidden relative" style={{ backgroundColor: 'var(--bg-main)' }}>
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-3xl opacity-40 mix-blend-multiply" style={{ backgroundColor: 'var(--rose-400)' }}></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-3xl opacity-30 mix-blend-multiply" style={{ backgroundColor: 'var(--rose-900)' }}></div>

      <div className="w-full max-w-md relative z-10">

        {/* Login */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20 mx-4 md:mx-0 animate-fade-in-up">

          {/* Fondo */}
          <div className="p-6 md:p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
            <div className="relative z-10">

              {/* Logos */}
              <div className="flex justify-between items-center w-full mb-6 md:mb-8">
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-[60px] md:h-[75px] object-contain mix-blend-multiply" />
                <img src={logoSIJAF} alt="SIJAF Logo" className="h-[80px] md:h-[100px] object-contain mix-blend-multiply" />
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold mb-1 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                {getGreeting()}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 font-medium">
                Ingresa con tus credenciales institucionales
              </p>
              
              {error && (
                <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm font-semibold border border-red-200">
                  {error}
                </div>
              )}
            </div>
          </div>

          <div className="px-8 pb-8 pt-2">
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Input Identificador */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                  Código institucional o correo
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    autoComplete="username"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{
                      backgroundColor: 'rgba(223, 217, 216, 0.4)',
                      borderColor: 'transparent',
                      color: 'var(--rose-900)'
                    }}
                    placeholder="Código o correo UdeG"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    required
                  />
                </div>
              </div>

              {/* Input Contraseña */}
              <div className="space-y-1.5 pt-2">
                <div className="flex justify-between items-center ml-1">
                  <label className="text-sm font-bold block" style={{ color: 'var(--rose-900)' }}>
                    Contraseña
                  </label>
                  <Link to="/forgot-password" className="text-xs font-bold hover:underline transition-all" style={{ color: 'var(--rose-700)' }}>
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full pl-11 pr-11 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{
                      backgroundColor: 'rgba(223, 217, 216, 0.4)',
                      borderColor: 'transparent',
                      color: 'var(--rose-900)'
                    }}
                    placeholder="••••••••"
                    onFocus={(e) => { e.target.style.borderColor = 'var(--rose-400)'; e.target.style.backgroundColor = 'white'; }}
                    onBlur={(e) => { e.target.style.borderColor = 'transparent'; e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)'; }}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center transition-opacity"
                    style={{ color: 'var(--rose-700)', opacity: 0.7 }}
                    onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                    onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Botón Principal */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-bold text-white shadow-md transition-all mt-6 cursor-pointer disabled:opacity-70"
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
                {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
              </button>
              <div className="text-center mt-4 pb-2">
                <span className="text-sm font-medium" style={{ color: 'var(--rose-900)' }}>
                  ¿No tienes cuenta?{' '}
                </span>
                <Link to="/register" className="text-sm font-bold hover:underline transition-all" style={{ color: 'var(--rose-700)' }}>
                  Regístrate aquí
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
