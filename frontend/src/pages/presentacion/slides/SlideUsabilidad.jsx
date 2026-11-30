import React, { useState } from 'react';
import { CheckCircle2, Timer, Star, Download, MousePointerClick, Upload, Send, Layers } from 'lucide-react';
import { SlideHeader, SlideFooter, CircularGauge } from '../components/SlidePrimitives';
import { useCountUp } from '../hooks/useCountUp';

const STEPS = [
  { tag: 'PASO 1', title: 'Elegir fecha', note: 'Selecciona materia y día de falta', icon: MousePointerClick },
  { tag: 'PASO 2', title: 'Subir receta', note: 'Adjunta foto o PDF desde tu equipo', icon: Upload },
  { tag: 'PASO 3', title: 'Enviar', note: 'Recibes tu folio de seguimiento al instante', icon: Send },
];

export default function SlideUsabilidad() {
  const [activeStep, setActiveStep] = useState(0);
  const efectividad = useCountUp(100, 900);
  const eficiencia = useCountUp(26.8, 950, 1);
  const seq = useCountUp(6.56, 1000, 2);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="PRUEBAS CON USUARIOS REALES"
        title="Tan intuitivo que se completa en 3 clics"
      />

      {/* 3 Monumental Circular Gauge Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 reveal-up reveal-d2">
        <div className="apple-card rounded-3xl p-5 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#059669]" />
          <div className="pl-2">
            <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#059669]">
              SIN ERRORES
            </span>
            <div className="text-[clamp(2.2rem,3.6vw,3rem)] font-black tracking-[-0.045em] text-[#059669] tabular-nums leading-none my-1">
              {efectividad}%
            </div>
            <div className="text-xs font-semibold text-[#64748B]">Lo lograron a la primera</div>
          </div>
          <CircularGauge percent={100} color="#059669" size={64} strokeWidth={5.5}>
            <CheckCircle2 size={22} className="text-[#059669]" />
          </CircularGauge>
        </div>

        <div className="apple-card rounded-3xl p-5 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1E293B]" />
          <div className="pl-2">
            <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#1E293B]">
              RAPIDEZ
            </span>
            <div className="text-[clamp(2.2rem,3.6vw,3rem)] font-black tracking-[-0.045em] text-[#1E293B] tabular-nums leading-none my-1">
              {eficiencia} s
            </div>
            <div className="text-xs font-semibold text-[#64748B]">Para enviar solicitud</div>
          </div>
          <CircularGauge percent={86} color="#1E293B" size={64} strokeWidth={5.5}>
            <Timer size={22} className="text-[#1E293B]" />
          </CircularGauge>
        </div>

        <div className="apple-card rounded-3xl p-5 flex items-center justify-between gap-3 relative overflow-hidden">
          <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CD5700]" />
          <div className="pl-2">
            <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700]">
              FACILIDAD DE USO
            </span>
            <div className="text-[clamp(2.2rem,3.6vw,3rem)] font-black tracking-[-0.045em] text-[#CD5700] tabular-nums leading-none my-1">
              {seq} <span className="text-lg font-bold text-[#94A3B8]">/ 7</span>
            </div>
            <div className="text-xs font-semibold text-[#64748B]">Calificación de usuarios</div>
          </div>
          <CircularGauge percent={93.7} color="#CD5700" size={64} strokeWidth={5.5}>
            <Star size={22} className="text-[#CD5700]" />
          </CircularGauge>
        </div>
      </div>

      {/* Bottom 2 Visual Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 my-auto reveal-up reveal-d3">
        {/* Before / After Download Improvement */}
        <div className="apple-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-xs font-extrabold">
                Mejora clave
              </span>
              <h3 className="text-base font-extrabold text-[#1E293B]">
                Descarga directa del oficio
              </h3>
            </div>
            <Download size={18} className="text-[#CD5700]" />
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-[#FEF2F2] border border-[#FECACA]">
              <div className="flex items-center justify-between text-xs font-bold text-[#DC2626] mb-2">
                <span>Antes · Escondido en una ventana</span>
                <span className="text-sm font-black">32 s</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#FECACA]/70 overflow-hidden">
                <div className="h-full bg-[#DC2626] rounded-full bar-grow" style={{ width: '100%' }} />
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0]">
              <div className="flex items-center justify-between text-xs font-bold text-[#059669] mb-2">
                <span>Ahora · Botón visible al instante</span>
                <span className="text-sm font-black">1 clic</span>
              </div>
              <div className="h-2.5 rounded-full bg-[#A7F3D0]/70 overflow-hidden">
                <div className="h-full bg-[#059669] rounded-full bar-grow" style={{ width: '12%', animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive 3-Click Stepper */}
        <div className="apple-card rounded-3xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Así lo usa el estudiante
            </h3>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1E293B] text-white font-bold text-[11px]">
              <Layers size={12} className="text-[#F1A46A]" />
              Probado en diseño
            </span>
          </div>

          <div className="grid grid-cols-3 gap-3">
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
                  className={`rounded-2xl p-3.5 text-center transition-all cursor-pointer border ${
                    isActive
                      ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-md scale-[1.03]'
                      : 'bg-[#F4F6F8] text-[#1E293B] border-[#E2E8F0] hover:border-[#CD5700]/40'
                  }`}
                >
                  <div
                    className={`w-9 h-9 mx-auto rounded-xl flex items-center justify-center mb-2 ${
                      isActive ? 'bg-[#CD5700] text-white' : 'bg-white text-[#CD5700]'
                    }`}
                  >
                    <Icon size={16} />
                  </div>
                  <div
                    className={`text-[10px] font-extrabold ${
                      isActive ? 'text-[#F1A46A]' : 'text-[#64748B]'
                    }`}
                  >
                    {step.tag}
                  </div>
                  <div className="text-xs font-bold leading-tight mt-0.5">{step.title}</div>
                </button>
              );
            })}
          </div>

          <div className="px-4 py-2.5 rounded-xl bg-[#F4F6F8] border border-[#E2E8F0] text-xs font-semibold text-[#334155] text-center">
            <span className="text-[#CD5700] font-extrabold">{STEPS[activeStep].tag}:</span>{' '}
            {STEPS[activeStep].note}
          </div>
        </div>
      </div>

      <SlideFooter note="Pruebas reales con usuarios externos" />
    </div>
  );
}
