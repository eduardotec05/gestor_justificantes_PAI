import React, { useState } from 'react';
import { Monitor, Shield, Cpu, Database, ArrowDown, Users, Wallet, Sparkles } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const LAYERS = [
  {
    code: '01',
    name: 'Pantalla Web',
    tech: 'Aplicación en React',
    tag: 'Rápida y clara',
    color: '#1E293B',
    badgeBg: '#F1F5F9',
    icon: Monitor,
  },
  {
    code: '02',
    name: 'Conexión Protegida',
    tech: 'Candado Digital HTTPS',
    tag: 'Datos cifrados',
    color: '#CD5700',
    badgeBg: '#FFF7ED',
    icon: Shield,
  },
  {
    code: '03',
    name: 'Cerebro del Sistema',
    tech: 'Servidor en Python (FastAPI)',
    tag: 'Reglas y oficios PDF',
    color: '#1E293B',
    badgeBg: '#F1F5F9',
    icon: Cpu,
  },
  {
    code: '04',
    name: 'Base de Datos',
    tech: 'MongoDB + Archivos Seguros',
    tag: 'Ágil y confiable',
    color: '#059669',
    badgeBg: '#ECFDF5',
    icon: Database,
  },
];

export default function SlideArquitectura() {
  const [activeLayer, setActiveLayer] = useState('04');

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="CÓMO ESTÁ CONSTRUIDO"
        title="Rápido, seguro y económico de mantener"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-auto items-stretch">
        {/* Left: Clean 4-Part System Stack */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-2 reveal-up reveal-d2">
          {LAYERS.map((layer, index) => {
            const Icon = layer.icon;
            const isActive = activeLayer === layer.code;
            return (
              <React.Fragment key={layer.code}>
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveLayer(layer.code);
                  }}
                  className={`apple-card rounded-2xl px-5 py-4 flex items-center justify-between gap-4 cursor-pointer relative overflow-hidden transition-all ${
                    isActive ? 'ring-2 ring-[#CD5700]/45 bg-white scale-[1.01]' : ''
                  }`}
                >
                  <div
                    className="absolute left-0 top-0 bottom-0 w-1.5"
                    style={{ backgroundColor: layer.color }}
                  />
                  <div className="flex items-center gap-3.5 pl-1">
                    <div
                      className="w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0"
                      style={{ backgroundColor: layer.badgeBg, color: layer.color }}
                    >
                      <Icon size={17} />
                    </div>
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                        {layer.code} · {layer.name}
                      </div>
                      <div className="text-base font-extrabold text-[#1E293B]">
                        {layer.tech}
                      </div>
                    </div>
                  </div>

                  <span
                    className="px-3 py-1 rounded-full text-xs font-bold shrink-0"
                    style={{ backgroundColor: layer.badgeBg, color: layer.color }}
                  >
                    {layer.tag}
                  </span>
                </div>

                {index < LAYERS.length - 1 && (
                  <div className="flex justify-center -my-1.5 z-10 pointer-events-none">
                    <div className="w-5 h-5 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#CD5700]">
                      <ArrowDown size={11} />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right: Plain-Language Benefits */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-3.5 reveal-up reveal-d3">
          <div className="apple-card-dark rounded-3xl p-5 text-white">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#F1A46A] mb-2">
              <Users size={14} /> CAPACIDAD EN HORAS PICO
            </div>
            <div className="text-3xl font-black tracking-tight mb-1">
              150 a la vez
            </div>
            <div className="text-xs text-slate-300 mb-3">
              Fluido incluso en semanas de exámenes
            </div>
            <div className="h-2 rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#CD5700] to-[#F1A46A] bar-grow"
                style={{ width: '68%' }}
              />
            </div>
          </div>

          <div className="apple-card rounded-3xl p-5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#059669] mb-1">
              <Wallet size={14} /> MUY BAJO COSTO
            </div>
            <div className="text-3xl font-black tracking-tight text-[#059669]">
              $400–$600 <span className="text-sm font-bold text-[#64748B]">MXN/mes</span>
            </div>
            <div className="text-xs font-medium text-[#64748B] mt-1">
              Un solo servidor fácil de cuidar por 3 personas
            </div>
          </div>

          <div className="apple-card rounded-3xl p-4">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#CD5700] mb-2">
              <Sparkles size={13} /> DISEÑO INTELIGENTE
            </div>
            <p className="text-xs font-semibold text-[#334155] leading-relaxed">
              Todo vive en un sistema ordenado por módulos: sin costos inflados ni servidores innecesarios.
            </p>
          </div>
        </div>
      </div>

      <SlideFooter note="React · Python · MongoDB" />
    </div>
  );
}
