import React, { useState } from 'react';
import { Lock, User } from 'lucide-react';
import logoCualtos from '../assets/logo-cualtos.png';
import logoSijaf from '../assets/sijaf-logo.png';

export default function Login() {
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    console.log('Intento de login con:', { codigo, password });
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 overflow-hidden relative" style={{ backgroundColor: 'var(--bg-main)' }}>
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-3xl opacity-40 mix-blend-multiply" style={{ backgroundColor: 'var(--rose-400)' }}></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-3xl opacity-30 mix-blend-multiply" style={{ backgroundColor: 'var(--rose-900)' }}></div>

      <div className="w-full max-w-md relative z-10">

        {/* Login */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20">

          {/* Encabezado */}
          <div className="p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>

            <div className="relative z-10">
              {/* Logos */}
              <div className="flex justify-between items-center w-full mb-8">
                <img src={logoCualtos} alt="CUAltos Logo" className="h-[50px] object-contain mix-blend-multiply" />
                <img src={logoSijaf} alt="SIJAF Logo" className="h-[50px] object-contain mix-blend-multiply" />
              </div>

              <div className="w-16 h-16 mx-auto bg-white rounded-2xl shadow-sm border flex items-center justify-center mb-6 transform rotate-3" style={{ borderColor: 'var(--rose-400)' }}>
                <User size={32} style={{ color: 'var(--rose-700)' }} />
              </div>
              <h1 className="text-3xl font-extrabold mb-2 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                Bienvenido
              </h1>
              <p className="font-semibold" style={{ color: 'var(--rose-700)' }}>
                Sistema Interno de Justificación de Faltas
              </p>
            </div>
          </div>

          <div className="px-8 pb-8 pt-2">
            <form onSubmit={handleLogin} className="space-y-5">

              {/* Input */}
              <div className="space-y-1.5">
                <label className="text-sm font-bold block ml-1" style={{ color: 'var(--rose-900)' }}>
                  Código de Estudiante
                </label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                  <input
                    type="text"
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
                    style={{
                      backgroundColor: 'rgba(223, 217, 216, 0.4)',
                      borderColor: 'transparent',
                      color: 'var(--rose-900)'
                    }}
                    placeholder="Código de Estudiante"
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
                  <a href="#" className="text-xs font-bold hover:underline transition-all" style={{ color: 'var(--rose-700)' }}>
                    ¿Olvidaste tu contraseña?
                  </a>
                </div>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={18} style={{ color: 'var(--rose-700)' }} className="opacity-70 group-focus-within:opacity-100 transition-opacity" />
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border-2 outline-none transition-all duration-300"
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
                </div>
              </div>

              {/* Botón Principal */}
              <button
                type="submit"
                className="w-full py-4 rounded-xl font-bold text-white shadow-md transition-all mt-6 cursor-pointer"
                style={{
                  backgroundColor: 'var(--rose-700)',
                  transform: 'translateY(0)',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(100, 36, 47, 0.2)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0, 0, 0, 0.1)';
                }}
              >
                Inicia Sesión
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm font-medium" style={{ color: 'var(--rose-900)' }}>
                ¿No tienes cuenta? <a href="#" className="font-bold hover:underline ml-1" style={{ color: 'var(--rose-700)' }}>Solicita acceso</a>
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm font-semibold mt-12 opacity-60" style={{ color: 'var(--rose-900)' }}>
          © 2026 Sistema Interno de Justificación de Faltas | CUAltos
        </p>
      </div>
    </div>
  );
}
