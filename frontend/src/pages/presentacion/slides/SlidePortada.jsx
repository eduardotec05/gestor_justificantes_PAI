import React from 'react';
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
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
            DEFENSA DDS
          </span>
          <span className="px-3 py-1.5 bg-[#CD5700] text-white text-[11px] font-bold font-mono tracking-[0.06em]">
            IEEE 1016 v1.0
          </span>
        </div>
      </div>

      {/* Center Apple Hero */}
      <div className="flex flex-col items-center max-w-3xl my-auto">
        <div className="reveal-up reveal-d1 float-gentle mb-6">
          <div className="w-28 h-28 rounded-[28px] bg-white border border-[#E2E8F0] shadow-[0_24px_60px_-15px_rgba(205,87,0,0.22)] flex items-center justify-center p-3">
            <img
              src={logoSIJAF}
              alt="SIJAF"
              className="w-full h-full object-contain mix-blend-multiply"
            />
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 border border-[#E2E8F0] text-[12px] font-semibold text-[#CD5700] mb-4 reveal-up reveal-d2 shadow-xs">
          <Sparkles size={13} />
          <span>Centro Universitario de los Altos · Universidad de Guadalajara</span>
        </div>

        <h1 className="text-[clamp(3.2rem,7vw,5.6rem)] font-black tracking-[-0.045em] leading-[0.95] text-grad-brand mb-4 reveal-up reveal-d2">
          SIJAF
        </h1>

        <p className="text-[clamp(1.15rem,2vw,1.65rem)] font-semibold tracking-[-0.02em] text-[#334155] mb-3 reveal-up reveal-d3">
          Sistema Integral de Justificación de Faltas
        </p>

        <p className="text-sm sm:text-base text-[#64748B] max-w-xl leading-relaxed mb-8 reveal-up reveal-d4">
          Transformación digital normativa bajo el <span className="font-semibold text-[#1E293B]">RGEPA Art. 54</span> con
          arquitectura modular en 4 capas, integridad SQL 3FN y verificación pública por código QR.
        </p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNext?.();
          }}
          className="reveal-up reveal-d5 group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#1E293B] hover:bg-[#CD5700] text-white text-sm font-semibold shadow-lg shadow-slate-900/15 transition-all duration-300 cursor-pointer"
        >
          <span>Iniciar Presentación</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* Bottom Team Strip */}
      <div className="w-full flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B] reveal-up reveal-d5">
        <div className="flex items-center gap-2 font-semibold text-[#1E293B]">
          <ShieldCheck size={15} className="text-[#CD5700]" />
          <span>Equipo Code Wizards</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#334155] font-medium">
            Lizeth Gutiérrez
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#334155] font-medium">
            Diego Ornelas
          </span>
          <span className="px-2.5 py-1 rounded-full bg-white border border-[#E2E8F0] text-[#334155] font-medium">
            Eduardo Domínguez
          </span>
        </div>
        <span className="font-mono text-[11px] text-[#64748B]">
          Usa ← → o Espacio para navegar
        </span>
      </div>
    </div>
  );
}
