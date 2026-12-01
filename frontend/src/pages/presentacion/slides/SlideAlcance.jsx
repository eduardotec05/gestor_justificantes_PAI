import React, { useState } from 'react';
import { CheckCircle2, XCircle, UserCheck, Clock, FileCheck2, QrCode, ArrowRight, CalendarCheck, Zap } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const HIGHLIGHTS = [
  {
    id: 'plazo',
    tag: 'REGLA DE FECHAS',
    metric: '5 días',
    title: 'Revisión automática',
    sub: 'Calcula los días hábiles al instante',
    accent: '#1E293B',
    metricColor: '#059669',
    icon: CalendarCheck,
  },
  {
    id: 'oficio',
    tag: 'OFICIO DIGITAL',
    metric: '2 seg',
    title: 'PDF listo al aprobar',
    sub: 'Con folio único y sello oficial',
    accent: '#CD5700',
    metricColor: '#CD5700',
    icon: Zap,
  },
  {
    id: 'qr',
    tag: 'PARA TODOS',
    metric: 'RAPIDEZ',
    title: 'PROCESO RÁPIDO Y SEGURO',
    sub: 'Escanea con el celular y listo',
    accent: '#059669',
    metricColor: '#059669',
    icon: QrCode,
  },
];

export default function SlideAlcance() {
  const [selected, setSelected] = useState('oficio');

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="QUÉ HACE SIJAF"
        title="Todo el proceso en un solo lugar"
      />

      {/* Cycle Flow Ribbon */}
      <div className="hidden sm:flex items-center justify-between px-6 py-3.5 rounded-2xl bg-[#1E293B] text-white shadow-md reveal-up reveal-d2">
        {[
          { icon: UserCheck, label: '1. Estudiante', sub: 'Envía solicitud' },
          { icon: Clock, label: '2. Sistema', sub: 'Comunicación extremos' },
          { icon: FileCheck2, label: '3. Coordinación', sub: 'Dictaminar solicitud' },
          { icon: QrCode, label: '4. Profesor', sub: 'Escanea el código QR' },
        ].map((step, i, arr) => {
          const Icon = step.icon;
          return (
            <React.Fragment key={step.label}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 text-[#F1A46A] flex items-center justify-center">
                  <Icon size={18} />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">{step.label}</div>
                  <div className="text-[11px] text-slate-300">{step.sub}</div>
                </div>
              </div>
              {i < arr.length - 1 && (
                <ArrowRight size={16} className="text-[#F1A46A] pulse-flow shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Scope In / Out — Friendly Chips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 reveal-up reveal-d3">
        <div className="apple-card rounded-3xl p-5 border-t-[3px] border-t-[#059669]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-xs font-extrabold mb-3">
            <CheckCircle2 size={14} />
            QUÉ SÍ HACE
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              'Envío de solicitudes',
              'Aprobación en coordinación',
              'Oficio oficial en PDF',
              'Verificación con código QR',
            ].map((item) => (
              <span
                key={item}
                className="px-3 py-1.5 rounded-xl bg-[#ECFDF5]/70 border border-[#A7F3D0] text-xs font-bold text-[#065F46]"
              >
                ✓ {item}
              </span>
            ))}
          </div>
        </div>

        <div className="apple-card rounded-3xl p-5 border-t-[3px] border-t-[#DC2626]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] text-xs font-extrabold mb-3">
            <XCircle size={14} />
            QUÉ NO INCLUYE POR AHORA
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              'Conexión directa a SIIAU',
              'Lectura automática de letra médica',
            ].map((item) => (
              <span
                key={item}
                className="px-3 py-1.5 rounded-xl bg-[#FEF2F2]/80 border border-[#FECACA] text-xs font-bold text-[#991B1B]"
              >
                ✕ {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Bento Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto reveal-up reveal-d4">
        {HIGHLIGHTS.map((item) => {
          const isSelected = selected === item.id;
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelected(item.id);
              }}
              className={`apple-card rounded-3xl p-5 cursor-pointer relative overflow-hidden transition-all ${
                isSelected ? 'ring-2 ring-[#CD5700]/45 bg-white scale-[1.01]' : ''
              }`}
            >
              <div
                className="absolute top-0 left-0 right-0 h-1"
                style={{ backgroundColor: item.accent }}
              />
              <div className="flex items-center justify-between mb-3">
                <div
                  className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#F1F5F9]"
                  style={{ color: item.accent }}
                >
                  <Icon size={16} />
                </div>
                <span className="text-[10px] font-bold tracking-wider uppercase text-[#64748B]">
                  {item.tag}
                </span>
              </div>

              <div
                className="text-[clamp(1.8rem,2.8vw,2.4rem)] font-black tracking-[-0.04em] leading-none mb-2"
                style={{ color: item.metricColor }}
              >
                {item.metric}
              </div>

              <div className="text-sm font-extrabold text-[#1E293B]">{item.title}</div>
              <div className="text-xs text-[#64748B] mt-0.5">{item.sub}</div>
            </div>
          );
        })}
      </div>

      <SlideFooter note="Ciclo completo Estudiante · Coordinación · Profesor" />
    </div>
  );
}
