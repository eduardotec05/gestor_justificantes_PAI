import React, { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, ArrowLeft, KeyRound } from 'lucide-react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import logoCUAltos from '../../assets/logo-cualtos.png';
import logoSIJAF from '../../assets/logo-sijaf.png';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [validatingToken, setValidatingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [tokenError, setTokenError] = useState('');
  const [emailMasked, setEmailMasked] = useState('');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenValid(false);
      setTokenError('No se proporcionó ningún token de recuperación.');
      setValidatingToken(false);
      return;
    }

    const checkToken = async () => {
      try {
        const response = await api.get(`/auth/verify-reset-token?token=${encodeURIComponent(token)}`);
        setTokenValid(true);
        if (response.data?.email_masked) {
          setEmailMasked(response.data.email_masked);
        }
      } catch (err) {
        setTokenValid(false);
        setTokenError(err.response?.data?.detail || 'El enlace de recuperación es inválido o ha expirado.');
      } finally {
        setValidatingToken(false);
      }
    };

    checkToken();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.');
      return;
    }
    if (!/[A-Z]/.test(password)) {
      setError('La contraseña debe contener al menos una letra mayúscula.');
      return;
    }
    if (!/[0-9]/.test(password)) {
      setError('La contraseña debe contener al menos un número.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Las contraseñas ingresadas no coinciden.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', {
        token: token,
        nueva_password: password,
      });
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Error al actualizar la contraseña. El enlace puede haber expirado.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 overflow-hidden relative"
      style={{ backgroundColor: 'var(--bg-main)' }}
    >
      <div
        className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-3xl opacity-40 mix-blend-multiply"
        style={{ backgroundColor: 'var(--rose-400)' }}
      ></div>
      <div
        className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-3xl opacity-30 mix-blend-multiply"
        style={{ backgroundColor: 'var(--rose-900)' }}
      ></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20 mx-4 md:mx-0 animate-fade-in-up">
          {/* Header */}
          <div className="p-6 md:p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center w-full mb-6">
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-[55px] md:h-[65px] object-contain mix-blend-multiply" />
                <img src={logoSIJAF} alt="SIJAF Logo" className="h-[70px] md:h-[85px] object-contain mix-blend-multiply" />
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold mb-2 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                Nueva contraseña
              </h1>
              {emailMasked && (
                <p className="text-xs text-gray-500">
                  Para la cuenta: <strong className="text-gray-700">{emailMasked}</strong>
                </p>
              )}
            </div>
          </div>

          <div className="px-8 pb-8 pt-2">
            {validatingToken ? (
              <div className="py-12 flex flex-col items-center justify-center space-y-3">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2" style={{ borderColor: 'var(--rose-700)' }}></div>
                <p className="text-xs text-gray-500 font-medium">Validando enlace de seguridad...</p>
              </div>
            ) : !tokenValid ? (
              <div className="space-y-5 animate-fade-in text-center">
                <div className="p-5 bg-red-50 border border-red-200 rounded-2xl space-y-3">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <AlertCircle className="text-red-600" size={28} />
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Enlace inválido o expirado</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">{tokenError}</p>
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <Link
                    to="/forgot-password"
                    className="w-full py-3.5 rounded-xl font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    style={{ backgroundColor: 'var(--rose-700)' }}
                  >
                    Solicitar un nuevo enlace
                  </Link>
                  <Link
                    to="/login"
                    className="text-xs font-bold text-gray-500 hover:text-[var(--rose-700)] py-2 transition-colors"
                  >
                    Volver al inicio de sesión
                  </Link>
                </div>
              </div>
            ) : success ? (
              <div className="space-y-5 animate-fade-in text-center">
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle className="text-emerald-600" size={28} />
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">¡Contraseña actualizada!</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Tu contraseña ha sido actualizada con éxito. Serás redirigido al inicio de sesión en unos momentos.
                  </p>
                </div>

                <Link
                  to="/login"
                  className="w-full py-3.5 rounded-xl font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  style={{ backgroundColor: 'var(--rose-700)' }}
                >
                  <ArrowLeft size={18} />
                  Iniciar sesión ahora
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs font-semibold border border-red-200 flex items-center gap-2">
                    <AlertCircle size={16} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Nueva contraseña */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Nueva contraseña
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <Lock size={17} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-3.5 rounded-xl border-2 outline-none text-sm transition-all duration-300"
                      style={{
                        backgroundColor: 'rgba(223, 217, 216, 0.4)',
                        borderColor: 'transparent',
                        color: 'var(--rose-900)',
                      }}
                      placeholder="Mínimo 8 caracteres"
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--rose-400)';
                        e.target.style.backgroundColor = 'white';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = 'transparent';
                        e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)';
                      }}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer transition-opacity"
                      style={{ color: 'var(--rose-700)', opacity: 0.7 }}
                      onMouseOver={(e) => e.currentTarget.style.opacity = 1}
                      onMouseOut={(e) => e.currentTarget.style.opacity = 0.7}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Confirmar contraseña */}
                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Confirmar nueva contraseña
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <KeyRound size={17} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-3.5 rounded-xl border-2 outline-none text-sm transition-all duration-300"
                      style={{
                        backgroundColor: 'rgba(223, 217, 216, 0.4)',
                        borderColor: 'transparent',
                        color: 'var(--rose-900)',
                      }}
                      placeholder="Repite tu nueva contraseña"
                      onFocus={(e) => {
                        e.target.style.borderColor = 'var(--rose-400)';
                        e.target.style.backgroundColor = 'white';
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = 'transparent';
                        e.target.style.backgroundColor = 'rgba(223, 217, 216, 0.4)';
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-[11px] text-gray-500 space-y-1">
                  <p className="font-semibold text-gray-700">Requisitos de seguridad:</p>
                  <ul className="list-disc list-inside space-y-0.5">
                    <li className={password.length >= 8 ? 'text-emerald-600 font-semibold' : ''}>Al menos 8 caracteres</li>
                    <li className={/[A-Z]/.test(password) ? 'text-emerald-600 font-semibold' : ''}>Al menos 1 mayúscula (A-Z)</li>
                    <li className={/[0-9]/.test(password) ? 'text-emerald-600 font-semibold' : ''}>Al menos 1 número (0-9)</li>
                  </ul>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold text-white shadow-md transition-all mt-4 cursor-pointer disabled:opacity-70 text-sm"
                  style={{ backgroundColor: 'var(--rose-700)' }}
                >
                  {loading ? 'Guardando contraseña...' : 'Actualizar contraseña'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
