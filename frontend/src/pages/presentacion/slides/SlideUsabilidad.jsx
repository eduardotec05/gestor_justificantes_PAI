import React, { useState } from 'react';
import { CheckCircle2, Timer, Star, Download, MousePointerClick, Upload, Send, Layers } from 'lucide-react';
import { SlideHeader, SlideFooter, CircularGauge } from '../components/SlidePrimitives';
import { useCountUp } from '../hooks/useCountUp';

const STEPS = [
  {
    num: 1,
    tag: 'CLIC 1',
    title: 'Nueva Solicitud',
    desc: 'Selección de materia, fechas y validación automática de 5 días hábiles.',
    icon: MousePointerClick,
    color: '#1E293B',
  },
  {
    num: 2,
    tag: 'CLIC 2',
    title: 'Carga Receta',
    desc: 'Adjunto PDF/JPG ≤ 5 MB con vista previa instantánea y hash SHA-256.',
    icon: Upload,
    color: '#CD5700',
  },
  {
    num: 3,
    tag: 'CLIC 3',
    title: 'Confirmar Envío',
    desc: 'Registro inmutable en BD y notificación inmediata a coordinación.',
    icon: Send,
    color: '#059669',
  },
];

export default function SlideUsabilidad() {
  const [activeStep, setActiveStep] = useState(0);
  const efectividad = useCountUp(100, 900);
  const eficiencia = useCountUp(26.8, 950, 1);
  const seq = useCountUp(6.56, 1000, 2);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="VALIDACIÓN DE USABILIDAD · PAQUETE P06-F"
        title="La prueba con 3 usuarios externos logró 100% de éxito y corrigió 4 fricciones clave"
      />

      {/* Top 3 KPI Cards with Apple Circular Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 reveal-up reveal-d2">
        <div className="apple-card rounded-2xl p-4 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#059669]" />
          <div className="pl-2">
            <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#059669]">
              TASA DE EFECTIVIDAD
            </span>
            <div className="text-[clamp(1.9rem,3.1vw,2.5rem)] font-black tracking-[-0.04em] text-[#059669] tabular-nums leading-tight">
              {efectividad}%
            </div>
            <div className="text-xs font-bold text-[#1E293B]">Resolución de tareas</div>
            <div className="text-[11px] text-[#64748B]">9 de 9 ejecuciones con éxito</div>
          </div>
          <CircularGauge percent={100} color="#059669" size={60} strokeWidth={5.5}>
            <CheckCircle2 size={20} className="text-[#059669]" />
          </CircularGauge>
        </div>

        <div className="apple-card rounded-2xl p-4 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1E293B]" />
          <div className="pl-2">
            <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#1E293B]">
              EFICIENCIA OPERATIVA
            </span>
            <div className="text-[clamp(1.9rem,3.1vw,2.5rem)] font-black tracking-[-0.04em] text-[#1E293B] tabular-nums leading-tight">
              {eficiencia} s
            </div>
            <div className="text-xs font-bold text-[#1E293B]">Tiempo promedio</div>
            <div className="text-[11px] text-[#64748B]">Duración medida por trámite</div>
          </div>
          <CircularGauge percent={86} color="#1E293B" size={60} strokeWidth={5.5}>
            <Timer size={20} className="text-[#1E293B]" />
          </CircularGauge>
        </div>

        <div className="apple-card rounded-2xl p-4 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CD5700]" />
          <div className="pl-2">
            <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700]">
              SATISFACCIÓN SUBJETIVA
            </span>
            <div className="text-[clamp(1.9rem,3.1vw,2.5rem)] font-black tracking-[-0.04em] text-[#CD5700] tabular-nums leading-tight">
              {seq} <span className="text-lg font-bold text-[#94A3B8]">/ 7</span>
            </div>
            <div className="text-xs font-bold text-[#1E293B]">Calificación SEQ</div>
            <div className="text-[11px] text-[#64748B]">Facilidad de uso percibida</div>
          </div>
          <CircularGauge percent={93.7} color="#CD5700" size={60} strokeWidth={5.5}>
            <Star size={20} className="text-[#CD5700]" />
          </CircularGauge>
        </div>
      </div>

      {/* Bottom 2 Interactive Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 my-auto reveal-up reveal-d3">
        {/* HAL-01 Before / After */}
        <div className="apple-card rounded-2xl p-5 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] font-mono text-xs font-extrabold">
                HAL-01
              </span>
              <span className="text-xs font-extrabold tracking-[0.06em] uppercase text-[#CD5700]">
                OPTIMIZACIÓN DE FRICCIÓN CRÍTICA
              </span>
            </div>
            <h3 className="text-base font-extrabold text-[#1E293B] mb-3 flex items-center gap-2">
              <Download size={17} className="text-[#CD5700]" />
              Corrección HAL-01: Descarga Directa
            </h3>

            {/* Before / After visual bars */}
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA]">
                <div className="flex items-center justify-between text-xs font-bold text-[#DC2626] mb-1">
                  <span>Fricción detectada (Antes)</span>
                  <span className="font-mono">32 s en modal</span>
                </div>
                <p className="text-[12px] text-[#7F1D1D] leading-snug mb-2">
                  Demora crítica de 32 s en modal previo para ubicar la opción de descarga.
                </p>
                <div className="h-2 rounded-full bg-[#FECACA]/70 overflow-hidden">
                  <div className="h-full bg-[#DC2626] rounded-full bar-grow" style={{ width: '100%' }} />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0]">
                <div className="flex items-center justify-between text-xs font-bold text-[#059669] mb-1">
                  <span>Solución implementada (Después)</span>
                  <span className="font-mono">1 clic directo</span>
                </div>
                <p className="text-[12px] text-[#065F46] leading-snug mb-2">
                  Incorporación de botón de descarga directo en tarjeta <strong>UI-02</strong> y tabla <strong>UI-04</strong>.
                </p>
                <div className="h-2 rounded-full bg-[#A7F3D0]/70 overflow-hidden">
                  <div className="h-full bg-[#059669] rounded-full bar-grow" style={{ width: '12%', animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive 3-Click Flow */}
        <div className="apple-card rounded-2xl overflow-hidden flex flex-col">
          <div className="bg-[#1E293B] px-5 py-3 text-white flex items-center justify-between">
            <span className="text-xs font-extrabold tracking-[0.08em] uppercase">
              ARQUITECTURA DE INTERACCIÓN
            </span>
            <span className="text-[10.5px] font-mono text-[#F1A46A] font-bold">
              UI/UX VALIDADO
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Flujo optimizado en 3 clics interactivos
              </h3>
              <p className="text-xs text-[#64748B] mt-0.5">
                Haz clic en cada paso para explorar el recorrido completo de solicitud:
              </p>
            </div>

            {/* Interactive 3-Step Horizontal Stepper */}
            <div className="grid grid-cols-3 gap-2.5">
              {STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isActive = activeStep === idx;
                return (
                  <button
                    key={step.tag}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveStep(idx);
                    }}
                    className={`rounded-xl p-3 text-center transition-all cursor-pointer border ${
                      isActive
                        ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-md scale-[1.03]'
                        : 'bg-[#F4F6F8] text-[#1E293B] border-[#E2E8F0] hover:border-[#CD5700]/40'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 mx-auto rounded-lg flex items-center justify-center mb-1.5 ${
                        isActive ? 'bg-[#CD5700] text-white' : 'bg-white text-[#CD5700] shadow-2xs'
                      }`}
                    >
                      <Icon size={15} />
                    </div>
                    <div
                      className={`text-[10px] font-mono font-extrabold tracking-wider ${
                        isActive ? 'text-[#F1A46A]' : 'text-[#64748B]'
                      }`}
                    >
                      {step.tag}
                    </div>
                    <div className="text-xs font-bold leading-tight mt-0.5">
                      {step.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Active Step Description */}
            <div className="px-3.5 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#E2E8F0] text-xs text-[#334155]">
              <strong className="text-[#CD5700]">{STEPS[activeStep].tag} · {STEPS[activeStep].title}:</strong>{' '}
              {STEPS[activeStep].desc}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0] text-xs">
              <span className="text-[#64748B]">
                <strong className="text-[#1E293B]">Acceso directo:</strong> Prototipo funcional validado en Figma.
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E293B]/8 text-[#1E293B] font-bold text-[11px]">
                <Layers size={12} className="text-[#CD5700]" />
                Figma
              </span>
            </div>
          </div>
        </div>
      </div>

      <SlideFooter caption="Figura 4. Resultados medidos de usabilidad P06-F. Fuente: Informe de Validación P06-F v1.0." />
    </div>
  );
}
