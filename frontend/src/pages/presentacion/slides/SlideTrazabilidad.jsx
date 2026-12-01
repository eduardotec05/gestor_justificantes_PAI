import React from 'react';
import { Layers, Users, Wallet } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const ESTIMATES = [
  {
    title: 'TAMAÑO DEL SISTEMA',
    value: '136',
    unit: 'puntos',
    basis: 'Medido según cada función real',
    range: '109 – 163 puntos',
    accent: '#1E293B',
    icon: Layers,
  },
  {
    title: 'TRABAJO DE EQUIPO',
    value: '13.6',
    unit: 'meses-persona',
    basis: 'Equivale a ~4.5 meses entre 3',
    range: '10.9 – 16.3 meses-persona',
    accent: '#CD5700',
    icon: Users,
  },
  {
    title: 'VALOR DEL PROYECTO',
    value: '$234,440',
    unit: 'MXN',
    basis: 'Referencia salarial UdeG',
    range: '$187,552 – $281,328 MXN',
    accent: '#059669',
    icon: Wallet,
  },
];

export default function SlideTrazabilidad() {
  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="CALIDAD Y PRESUPUESTO"
        title="Cada función probada y con costo claro"
      />

      {/* 3 Clear Project Estimation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 my-auto reveal-up reveal-d2">
        {ESTIMATES.map((est) => {
          const Icon = est.icon;
          return (
            <div
              key={est.title}
              className="apple-card rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden"
            >
              <div
                className="absolute top-0 left-0 right-0 h-1.5"
                style={{ backgroundColor: est.accent }}
              />
              <div>
                <div className="flex items-center justify-between mb-3 pt-1">
                  <span
                    className="text-[10.5px] font-extrabold tracking-[0.09em] uppercase"
                    style={{ color: est.accent }}
                  >
                    {est.title}
                  </span>
                  <Icon size={17} style={{ color: est.accent }} />
                </div>

                <div className="flex items-baseline gap-1.5 mb-1">
                  <span
                    className="text-[clamp(2rem,3.3vw,2.75rem)] font-black tracking-[-0.045em] leading-none"
                    style={{ color: est.accent }}
                  >
                    {est.value}
                  </span>
                  <span className="text-xs font-bold text-[#64748B]">{est.unit}</span>
                </div>

                <div className="text-xs font-medium text-[#64748B] mb-4">{est.basis}</div>
              </div>

              <div className="pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center justify-between text-[11px] mb-1.5">
                  <span className="font-bold text-[#64748B]">Margen ±20%</span>
                  <span className="font-bold text-[#1E293B]">{est.range}</span>
                </div>
                <div className="h-2 rounded-full bg-[#E2E8F0] relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 left-[15%] right-[15%] rounded-full"
                    style={{ backgroundColor: est.accent, opacity: 0.8 }}
                  />
                  <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <SlideFooter note="Estimación formal de tiempo y presupuesto" />
    </div>
  );
}