import React, { useState } from 'react';
import { Mail, ArrowLeft, CheckCircle, AlertCircle, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import logoCUAltos from '../../assets/logo-cualtos.png';
import logoSIJAF from '../../assets/logo-sijaf.png';

export default function ForgotPassword() {
  const [identificador, setIdentificador] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [devUrl, setDevUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/forgot-password', {
        email: identificador.trim(),
      });

      setSubmitted(true);
      if (response.data?._dev_reset_url) {
        setDevUrl(response.data._dev_reset_url);
      }
    } catch (err) {
      console.error('Error al solicitar recuperación:', err);
      // Por seguridad OWASP mostramos mensaje amigable
      setSubmitted(true);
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
          {/* Encabezado con logos */}
          <div className="p-6 md:p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center w-full mb-6">
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-[55px] md:h-[65px] object-contain mix-blend-multiply" />
                <img src={logoSIJAF} alt="SIJAF Logo" className="h-[70px] md:h-[85px] object-contain mix-blend-multiply" />
              </div>

              <h1 className="text-2xl md:text-3xl font-extrabold mb-2 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                Recuperar contraseña
              </h1>
              <p className="text-xs md:text-sm text-gray-500 max-w-xs mx-auto">
                Ingresa tu correo institucional o código para recibir un enlace de restablecimiento.
              </p>
            </div>
          </div>

          <div className="px-8 pb-8 pt-2">
            {submitted ? (
              <div className="space-y-5 animate-fade-in">
                <div className="p-5 bg-orange-50 border border-orange-100 rounded-2xl text-center space-y-3">
                  <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <CheckCircle className="text-[var(--rose-700)]" size={28} />
                  </div>
                  <h3 className="font-bold text-gray-800 text-lg">Solicitud procesada</h3>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Si los datos corresponden a una cuenta registrada, hemos enviado las instrucciones y el enlace seguro a tu correo institucional.
                  </p>
                  <p className="text-[11px] text-gray-400">
                    Revisa también tu bandeja de correo no deseado o spam.
                  </p>
                </div>

                {devUrl && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-left text-xs">
                    <span className="font-bold text-amber-800 block mb-1">🛠️ Enlace directo (modo de desarrollo):</span>
                    <a
                      href={devUrl}
                      className="text-[var(--rose-700)] font-semibold underline break-all hover:opacity-80"
                    >
                      {devUrl}
                    </a>
                  </div>
                )}

                <Link
                  to="/login"
                  className="w-full py-3.5 rounded-xl font-bold text-white shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                  style={{ backgroundColor: 'var(--rose-700)' }}
                >
                  <ArrowLeft size={18} />
                  Volver al inicio de sesión
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="p-3 bg-red-50 text-red-700 rounded-xl text-sm font-semibold border border-red-200 flex items-center gap-2">
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                    Correo institucional o código
                  </label>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Mail size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                    </div>
                    <input
                      type="text"
                      value={identificador}
                      onChange={(e) => setIdentificador(e.target.value)}
                      className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                      style={{
                        backgroundColor: 'rgba(223, 217, 216, 0.4)',
                        borderColor: 'transparent',
                        color: 'var(--rose-900)',
                      }}
                      placeholder="alumno@alumnos.udg.mx o 220877073"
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

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-xl font-bold text-white shadow-md transition-all mt-4 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  style={{ backgroundColor: 'var(--rose-700)' }}
                >
                  {loading ? (
                    'Enviando enlace...'
                  ) : (
                    <>
                      <Send size={18} />
                      Enviar enlace de recuperación
                    </>
                  )}
                </button>

                <div className="text-center pt-2">
                  <Link
                    to="/login"
                    className="text-sm font-bold hover:underline transition-all flex items-center justify-center gap-1.5"
                    style={{ color: 'var(--rose-700)' }}
                  >
                    <ArrowLeft size={16} />
                    Regresar al inicio de sesión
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
