import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, GitCommitHorizontal, Layers, Users, Wallet } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const FLOW_NODES = [
  { role: 'NECESIDAD', code: 'Oficio PDF', sub: 'Objetivo', variant: 'primary' },
  { role: 'DISEÑO', code: 'Pantalla', sub: 'Vista clara', variant: 'neutral' },
  { role: 'SISTEMA', code: 'Generador', sub: 'Crea el PDF', variant: 'neutral' },
  { role: 'DATOS', code: 'MongoDB', sub: 'Guarda folio', variant: 'neutral' },
  { role: 'ENTREGA', code: 'Código QR', sub: 'Listo para usar', variant: 'neutral' },
  { role: 'PRUEBA', code: '100% OK', sub: 'Verificado', variant: 'success' },
];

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
    value: '$244,944',
    unit: 'MXN',
    basis: 'Referencia salarial UdeG',
    range: '$195,955 – $293,933 MXN',
    accent: '#059669',
    icon: Wallet,
  },
];

export default function SlideTrazabilidad() {
  const [hoveredNode, setHoveredNode] = useState(null);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="CALIDAD Y PRESUPUESTO"
        title="Cada función probada y con costo claro"
      />

      {/* Top: Clear End-to-End Quality Chain */}
      <div className="apple-card rounded-3xl p-5 reveal-up reveal-d2">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <GitCommitHorizontal size={18} className="text-[#CD5700]" />
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              De la idea a la prueba final (Ejemplo: Oficio Digital)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-xs font-bold">
            <CheckCircle2 size={13} />
            10 de 10 funciones completas
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
          {FLOW_NODES.map((node, idx) => {
            const isHighlighted = hoveredNode === idx;
            const baseClass =
              node.variant === 'primary'
                ? 'bg-[#1E293B] text-white border-[#1E293B]'
                : node.variant === 'success'
                ? 'bg-[#059669] text-white border-[#059669]'
                : 'bg-[#F8FAFC] text-[#1E293B] border-[#E2E8F0] hover:border-[#CD5700]/50';

            return (
              <React.Fragment key={node.code}>
                <div
                  onMouseEnter={() => setHoveredNode(idx)}
                  onMouseLeave={() => setHoveredNode(null)}
                  className={`flex-1 min-w-[110px] rounded-2xl px-3 py-3 text-center border transition-all duration-300 ${baseClass} ${
                    isHighlighted ? 'scale-105 shadow-md' : ''
                  }`}
                >
                  <div
                    className={`text-[9.5px] font-bold tracking-wider uppercase ${
                      node.variant === 'neutral' ? 'text-[#64748B]' : 'text-white/75'
                    }`}
                  >
                    {node.role}
                  </div>
                  <div className="text-sm font-black my-0.5">{node.code}</div>
                  <div
                    className={`text-[11px] font-medium ${
                      node.variant === 'neutral' ? 'text-[#475569]' : 'text-white/90'
                    }`}
                  >
                    {node.sub}
                  </div>
                </div>
                {idx < FLOW_NODES.length - 1 && (
                  <ArrowRight size={16} className="text-[#CD5700] shrink-0 pulse-flow" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Bottom: 3 Clear Project Estimation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-auto reveal-up reveal-d3">
        {ESTIMATES.map((est) => {
          const Icon = est.icon;
          return (
            <div
              key={est.title}
              className="apple-card rounded-3xl p-5 flex flex-col justify-between relative overflow-hidden"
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
