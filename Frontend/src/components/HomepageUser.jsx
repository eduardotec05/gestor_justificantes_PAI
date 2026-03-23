import React from 'react';
import logoCUAltos from '../assets/logo-cualtos.png';
import logoSIJAF from '../assets/logo-sijaf.png';
import App from '../App.css';

export default function HomepageUser() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-500 overflow-hidden relative" style={{ backgroundColor: 'var(--bg-main)' }}>
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full blur-3xl opacity-40 mix-blend-multiply" style={{ backgroundColor: 'var(--rose-400)' }}></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full blur-3xl opacity-30 mix-blend-multiply" style={{ backgroundColor: 'var(--rose-900)' }}></div>

      <div className="w-full max-w-md relative z-10">

        {/* Login */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border border-white/20">

          {/* Fondo */}
          <div className="p-8 text-center relative overflow-hidden pb-4">
            <div className="absolute inset-0 opacity-10" style={{ backgroundColor: 'var(--rose-900)' }}></div>
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white"></div>
            <div className="relative z-10">

              {/* Logos */}
              <div className="flex justify-between items-center w-full mb-8">
                <img src={logoCUAltos} alt="CUAltos Logo" className="h-[75px] object-contain mix-blend-multiply" />
                <img src={logoSIJAF} alt="SIJAF Logo" className="h-[100px] object-contain mix-blend-multiply" />
              </div>

              <h1 className="text-3xl font-extrabold mb-2 tracking-tight" style={{ color: 'var(--rose-900)' }}>
                {getGreeting()}
              </h1>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
