import React from 'react';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import logoCUAltos from '../../../assets/logo-cualtos.png';
import logoSIJAF from '../../../assets/logo-sijaf.png';

export default function SlidePortada({ onNext }) {
  return (
    <div className="w-full h-full flex flex-col items-center justify-between py-4 text-center">
      {/* Top institutional bar */}
      <div className="w-full flex items-center justify-between reveal-up reveal-d1">
        <div className="flex items-center gap-4">
          <img
            src={logoCUAltos}
            alt="CUAltos UdeG"
            className="h-11 object-contain mix-blend-multiply opacity-90"
          />
          <div className="h-6 w-[1px] bg-[#E2E8F0]" />
          <img
            src="/logo_udg.png"
            alt="Universidad de Guadalajara"
            className="h-10 object-contain opacity-90"
          />
        </div>
        <div className="inline-flex items-center rounded-full overflow-hidden border border-[#E2E8F0] shadow-xs">
          <span className="px-3.5 py-1.5 bg-[#1E293B] text-white text-[11px] font-bold tracking-[0.08em]">
            UNIVERSIDAD DE GUADALAJARA
          </span>
          <span className="px-3 py-1.5 bg-[#CD5700] text-white text-[11px] font-bold tracking-[0.06em]">
            CUALTOS
          </span>
        </div>
      </div>

      {/* Center Apple Hero */}
      <div className="flex flex-col items-center max-w-2xl my-auto">
        <div className="reveal-up reveal-d1 float-gentle mb-6">
          <div className="w-32 h-32 rounded-[32px] bg-white border border-[#E2E8F0] shadow-[0_24px_60px_-15px_rgba(205,87,0,0.22)] flex items-center justify-center p-3.5">
            <img
              src={logoSIJAF}
              alt="SIJAF"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>
        </div>

        <h1 className="text-[clamp(4rem,8vw,6.5rem)] font-black tracking-[-0.05em] leading-[0.92] text-grad-brand mb-3 reveal-up reveal-d2">
          SIJAF
        </h1>

        <p className="text-[clamp(1.25rem,2.2vw,1.75rem)] font-semibold tracking-[-0.025em] text-[#334155] mb-2 reveal-up reveal-d3">
          Sistema Interno de Jutificación Automatizada de Faltas.
        </p>

        <p className="text-sm font-medium text-[#64748B] mb-9 reveal-up reveal-d4">
          Rápido para el alumno · Claro para coordinación · Verificable con QR
        </p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext?.();
          }}
          className="reveal-up reveal-d5 group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#1E293B] hover:bg-[#CD5700] text-white text-sm font-semibold shadow-lg shadow-slate-900/15 transition-all duration-300 cursor-pointer"
        >
          <span>Comenzar</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Bottom Team Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0]/80 text-xs text-[#64748B] reveal-up reveal-d5">
        <div className="flex items-center gap-2 font-bold text-[#1E293B]">
          <ShieldCheck size={15} className="text-[#CD5700]" />
          <span>Equipo Code Wizards</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['Lizeth Gutiérrez', 'Diego Ornelas', 'Eduardo Domínguez'].map((member) => (
            <span
              key={member}
              className="px-3 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#334155] font-medium"
            >
              {member}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
