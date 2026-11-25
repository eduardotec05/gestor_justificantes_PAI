import React from 'react';
import { Users, Clock, TrendingDown, AlertTriangle, Scale, FileWarning, CheckCircle2 } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';
import { useCountUp } from '../hooks/useCountUp';

export default function SlideDiagnostico() {
  const alumnos = useCountUp(4500, 1000);
  const dias = useCountUp(7, 800);
  const reduccion = useCountUp(70, 950);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="DIAGNÓSTICO OPERATIVO Y PROBLEMÁTICA · RGEPA ART. 54"
        title="El trámite en papel expone a 4,500 alumnos de CUAltos a perder su plazo legal de 5 días"
      />

      {/* Top 3 KPI Bento Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 reveal-up reveal-d2">
        <div className="apple-card rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1E293B]" />
          <div className="flex items-center justify-between mb-1 pl-2">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#CD5700]">
              POBLACIÓN AFECTADA
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#1E293B]/8 text-[#1E293B] flex items-center justify-center">
              <Users size={16} />
            </div>
          </div>
          <div className="pl-2 text-[clamp(2rem,3.4vw,2.75rem)] font-black tracking-[-0.04em] text-[#1E293B] tabular-nums leading-none my-1">
            {alumnos.toLocaleString('es-MX')}
          </div>
          <p className="pl-2 text-xs text-[#64748B] font-medium">
            Alumnos distribuidos en 15 carreras de CUAltos
          </p>
        </div>

        <div className="apple-card rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CD5700]" />
          <div className="flex items-center justify-between mb-1 pl-2">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#CD5700]">
              DEMORA MANUAL
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#CD5700]/10 text-[#CD5700] flex items-center justify-center">
              <Clock size={16} />
            </div>
          </div>
          <div className="pl-2 text-[clamp(2rem,3.4vw,2.75rem)] font-black tracking-[-0.04em] text-[#CD5700] tabular-nums leading-none my-1">
            {dias} días
          </div>
          <p className="pl-2 text-xs text-[#64748B] font-medium">
            Espera acumulada frente a 5 días del plazo legal
          </p>
        </div>

        <div className="apple-card rounded-2xl p-4 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#059669]" />
          <div className="flex items-center justify-between mb-1 pl-2">
            <span className="text-[11px] font-bold tracking-[0.08em] uppercase text-[#059669]">
              META CUANTITATIVA SIJAF
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center">
              <TrendingDown size={16} />
            </div>
          </div>
          <div className="pl-2 text-[clamp(2rem,3.4vw,2.75rem)] font-black tracking-[-0.04em] text-[#059669] tabular-nums leading-none my-1">
            -{reduccion}%
          </div>
          <p className="pl-2 text-xs text-[#64748B] font-medium">
            Reducción en el tiempo total del trámite administrativo
          </p>
        </div>
      </div>

      {/* Graphic Resource: Animated Timeline Comparison vs Legal Limit */}
      <div className="apple-card rounded-2xl p-4 reveal-up reveal-d3">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-[#1E293B]">
            Brecha Operativa vs. Límite Normativo RGEPA Art. 54
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
            <AlertTriangle size={12} />
            +2 días fuera de plazo legal
          </span>
        </div>

        <div className="relative space-y-2.5">
          {/* Vertical 5-day legal limit marker (5/7 ≈ 71.4%) */}
          <div
            className="hidden sm:block absolute top-0 bottom-0 border-l-2 border-dashed border-[#DC2626]/70 z-10 pointer-events-none"
            style={{ left: 'calc(140px + (100% - 140px) * 0.714)' }}
          >
            <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-bold shadow-xs">
              Límite Legal: 5 días
            </span>
          </div>

          {/* Bar 1: Manual */}
          <div className="flex items-center gap-3">
            <span className="w-[130px] shrink-0 text-xs font-semibold text-[#475569]">
              Trámite en papel
            </span>
            <div className="flex-1 h-7 rounded-xl bg-[#F1F5F9] overflow-hidden relative">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#CD5700] to-[#DC2626] bar-grow flex items-center justify-between px-3 text-white text-[11px] font-bold"
                style={{ width: '100%', animationDelay: '200ms' }}
              >
                <span>20–30 min / dictamen en ventanilla</span>
                <span>7 días</span>
              </div>
            </div>
          </div>

          {/* Bar 2: SIJAF */}
          <div className="flex items-center gap-3">
            <span className="w-[130px] shrink-0 text-xs font-semibold text-[#059669]">
              Con SIJAF (-70%)
            </span>
            <div className="flex-1 h-7 rounded-xl bg-[#F1F5F9] overflow-hidden relative">
              <div
                className="h-full rounded-xl bg-gradient-to-r from-[#059669] to-[#10B981] bar-grow flex items-center justify-between px-3 text-white text-[11px] font-bold"
                style={{ width: '30%', animationDelay: '350ms' }}
              >
                <span>Registro digital</span>
                <span>≤ 2 días</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom 2 Analytical Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 reveal-up reveal-d4">
        <div className="apple-card rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#1E293B]/10 text-[#1E293B] flex items-center justify-center">
                <FileWarning size={15} />
              </div>
              <h3 className="text-sm font-extrabold text-[#1E293B] tracking-tight">
                Ineficiencia y Vulnerabilidad Operativa
              </h3>
            </div>
            <ul className="space-y-2 text-[12.5px] text-[#334155] leading-snug">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1E293B] shrink-0" />
                <span>
                  <strong className="text-[#1E293B]">Ineficiencia operativa:</strong> 20 a 30 minutos por dictamen manual, generando hasta 7 días de espera en ventanilla física.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#1E293B] shrink-0" />
                <span>
                  <strong className="text-[#1E293B]">Vulnerabilidad del proceso:</strong> Gestión manual susceptible a recetas alteradas y extravío recurrente de documentos probatorios.
                </span>
              </li>
            </ul>
          </div>
          <p className="mt-2.5 pt-2 border-t border-[#E2E8F0] text-[11.5px] text-[#64748B]">
            La saturación administrativa en periodos de evaluación crítica impide una dictaminación oportuna antes de que expire el derecho de apelación.
          </p>
        </div>

        <div className="apple-card rounded-2xl p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#CD5700]/12 text-[#CD5700] flex items-center justify-center">
                <Scale size={15} />
              </div>
              <h3 className="text-sm font-extrabold text-[#CD5700] tracking-tight">
                Impacto Legal y Académico en CUAltos
              </h3>
            </div>
            <ul className="space-y-2 text-[12.5px] text-[#334155] leading-snug">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#CD5700] shrink-0" />
                <span>
                  <strong className="text-[#1E293B]">Riesgo normativo estricto:</strong> El RGEPA Art. 54 impone un límite improrrogable de 5 días hábiles para justificar faltas.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#CD5700] shrink-0" />
                <span>
                  <strong className="text-[#1E293B]">Población afectada:</strong> 4,500 alumnos distribuidos en 15 carreras expuestos a reprobación por inasistencias no justificadas.
                </span>
              </li>
            </ul>
          </div>
          <div className="mt-2.5 px-3 py-2 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] flex items-center gap-2 text-[12px] font-semibold text-[#059669]">
            <CheckCircle2 size={15} className="shrink-0" />
            <span>
              <strong>Meta SIJAF:</strong> Reducción del 70% en el tiempo total del trámite administrativo mediante registro digital inmediato.
            </span>
          </div>
        </div>
      </div>

      <SlideFooter caption="Figura 1. Contexto operativo CUAltos. Fuente: ERS SIJAF v1.0." />
    </div>
  );
}
