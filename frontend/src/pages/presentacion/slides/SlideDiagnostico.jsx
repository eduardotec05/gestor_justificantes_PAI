import React from 'react';
import { Users, Clock, TrendingDown, AlertTriangle, Timer, FileWarning, Scale } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';
import { useCountUp } from '../hooks/useCountUp';

export default function SlideDiagnostico() {
  const alumnos = useCountUp(4500, 1000);
  const dias = useCountUp(7, 800);
  const reduccion = useCountUp(70, 950);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="EL PROBLEMA HOY"
        title="El trámite en papel llega demasiado tarde"
      />

      {/* 3 Monumental KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 reveal-up reveal-d2">
        <div className="apple-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1E293B]" />
          <div className="flex items-center justify-between pl-2 mb-2">
            <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#64748B]">
              COMUNIDAD CUALTOS
            </span>
            <Users size={18} className="text-[#1E293B]" />
          </div>
          <div className="pl-2 text-[clamp(2.6rem,4.4vw,3.6rem)] font-black tracking-[-0.045em] text-[#1E293B] tabular-nums leading-none">
            {alumnos.toLocaleString('es-MX')}
          </div>
          <p className="pl-2 text-sm font-medium text-[#64748B] mt-2">
            Estudiantes en 15 carreras
          </p>
        </div>

        <div className="apple-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CD5700]" />
          <div className="flex items-center justify-between pl-2 mb-2">
            <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#CD5700]">
              TRÁMITE EN VENTANILLA
            </span>
            <Clock size={18} className="text-[#CD5700]" />
          </div>
          <div className="pl-2 text-[clamp(2.6rem,4.4vw,3.6rem)] font-black tracking-[-0.045em] text-[#CD5700] tabular-nums leading-none">
            {dias} días
          </div>
          <p className="pl-2 text-sm font-medium text-[#64748B] mt-2">
            El reglamento solo da 5 días
          </p>
        </div>

        <div className="apple-card rounded-3xl p-5 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#059669]" />
          <div className="flex items-center justify-between pl-2 mb-2">
            <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#059669]">
              META CON SIJAF
            </span>
            <TrendingDown size={18} className="text-[#059669]" />
          </div>
          <div className="pl-2 text-[clamp(2.6rem,4.4vw,3.6rem)] font-black tracking-[-0.045em] text-[#059669] tabular-nums leading-none">
            -{reduccion}%
          </div>
          <p className="pl-2 text-sm font-medium text-[#64748B] mt-2">
            Menos tiempo de espera
          </p>
        </div>
      </div>

      {/* Visual Timeline Comparison */}
      <div className="apple-card rounded-3xl p-6 my-auto reveal-up reveal-d3">
        <div className="flex items-center justify-between mb-5">
          <span className="text-xs font-extrabold uppercase tracking-[0.08em] text-[#1E293B]">
            ¿Cuánto tarda un justificante?
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
            <AlertTriangle size={13} />
            Se pasa por 2 días
          </span>
        </div>

        <div className="relative space-y-4">
          <div
            className="hidden sm:block absolute -top-2 -bottom-2 border-l-2 border-dashed border-[#DC2626] z-10 pointer-events-none"
            style={{ left: 'calc(130px + (100% - 130px) * 0.714)' }}
          >
            <span className="absolute -top-6 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-full bg-[#DC2626] text-white text-[10.5px] font-bold">
              Plazo máximo: 5 días
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="w-[116px] shrink-0 text-xs font-bold text-[#475569]">
              Hoy en papel
            </span>
            <div className="flex-1 h-9 rounded-2xl bg-[#F1F5F9] overflow-hidden">
              <div
                className="h-full rounded-2xl bg-gradient-to-r from-[#CD5700] to-[#DC2626] bar-grow flex items-center justify-end px-4 text-white text-xs font-extrabold"
                style={{ width: '100%', animationDelay: '200ms' }}
              >
                7 días
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="w-[116px] shrink-0 text-xs font-bold text-[#059669]">
              Con SIJAF
            </span>
            <div className="flex-1 h-9 rounded-2xl bg-[#F1F5F9] overflow-hidden">
              <div
                className="h-full rounded-2xl bg-gradient-to-r from-[#059669] to-[#10B981] bar-grow flex items-center justify-end px-4 text-white text-xs font-extrabold"
                style={{ width: '30%', animationDelay: '350ms' }}
              >
                Menos de 2 días
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Human Root-Cause Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 reveal-up reveal-d4">
        <div className="apple-card rounded-2xl px-4 py-3.5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#1E293B]/8 text-[#1E293B] flex items-center justify-center shrink-0">
            <Timer size={18} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#1E293B]">20–30 min por caso</div>
            <div className="text-xs text-[#64748B]">Filas y revisión a mano</div>
          </div>
        </div>

        <div className="apple-card rounded-2xl px-4 py-3.5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#CD5700]/10 text-[#CD5700] flex items-center justify-center shrink-0">
            <FileWarning size={18} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#1E293B]">Papel vulnerable</div>
            <div className="text-xs text-[#64748B]">Recetas perdidas o alteradas</div>
          </div>
        </div>

        <div className="apple-card rounded-2xl px-4 py-3.5 flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#FEF2F2] text-[#DC2626] flex items-center justify-center shrink-0">
            <Scale size={18} />
          </div>
          <div>
            <div className="text-sm font-extrabold text-[#1E293B]">Plazo de 5 días</div>
            <div className="text-xs text-[#64748B]">El alumno pierde su derecho</div>
          </div>
        </div>
      </div>

      <SlideFooter note="Reglamento UdeG · Art. 54" />
    </div>
  );
}
