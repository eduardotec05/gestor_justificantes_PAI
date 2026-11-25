import React, { useState } from 'react';
import { Monitor, Shield, Cpu, Database, ArrowDown, Users, Wallet, Ban } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const LAYERS = [
  {
    code: 'L1',
    name: 'Capa Presentación',
    tech: 'React + Vite SPA',
    desc: 'SPA desarrollada en React + Vite para interacción reactiva.',
    color: '#1E293B',
    badgeBg: '#F1F5F9',
    icon: Monitor,
    detail: 'UI responsiva, validaciones reactivas RGEPA y experiencia en 3 clics.',
  },
  {
    code: 'L2',
    name: 'Capa Entrada y Seguridad',
    tech: 'Nginx + TLS 1.3',
    desc: 'Servidor inverso Nginx con cifrado TLS 1.3 y manejo de certificados.',
    color: '#CD5700',
    badgeBg: '#FFF7ED',
    icon: Shield,
    detail: 'Terminación HTTPS, rate limiting y aislamiento de red interna.',
  },
  {
    code: 'L3',
    name: 'Capa Lógica y Negocio',
    tech: 'FastAPI REST Core',
    desc: 'FastAPI REST Core estructurado en 12 componentes modulares (CMP).',
    color: '#1E293B',
    badgeBg: '#F1F5F9',
    icon: Cpu,
    detail: 'Servicios de dictaminación, cálculo de días hábiles, PDF + QR y auditoría.',
  },
  {
    code: 'L4',
    name: 'Capa Datos y Archivos',
    tech: 'PostgreSQL 16 + POSIX 600',
    desc: 'Base de datos relacional PostgreSQL 16 y almacenamiento Storage POSIX 600.',
    color: '#059669',
    badgeBg: '#ECFDF5',
    icon: Database,
    detail: '9 tablas en 3FN, restricciones CHECK normativas y evidencias con SHA-256.',
  },
];

export default function SlideArquitectura() {
  const [activeLayer, setActiveLayer] = useState('L3');

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="ARQUITECTURA EN 4 CAPAS · DECISIÓN ARQUITECTÓNICA DEC-01"
        title="Un monolito modular en 4 capas evita el costo de microservicios para 150 concurrentes"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 my-auto items-stretch">
        {/* Left: Interactive 4-Layer Architecture Stack */}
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
                  className={`apple-card rounded-2xl p-3.5 flex items-center gap-3.5 cursor-pointer relative overflow-hidden transition-all ${
                    isActive ? 'ring-2 ring-[#CD5700]/45 bg-white scale-[1.01]' : ''
                  }`}
                >
                  <div
                    className="absolute left-0 top-0 bottom-0 w-1.5"
                    style={{ backgroundColor: layer.color }}
                  />
                  <div
                    className="ml-2 w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 font-mono font-extrabold text-xs"
                    style={{ backgroundColor: layer.badgeBg, color: layer.color }}
                  >
                    <Icon size={15} className="mb-0.5" />
                    <span>{layer.code}</span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="text-[13.5px] font-extrabold text-[#1E293B] leading-snug">
                      {layer.name}:{' '}
                      <span style={{ color: layer.color }}>{layer.tech}</span>
                    </div>
                    <p className="text-[12px] text-[#64748B] leading-snug mt-0.5">
                      {layer.desc}
                    </p>
                    {isActive && (
                      <p className="text-[11px] font-medium text-[#CD5700] mt-1">
                        ↳ {layer.detail}
                      </p>
                    )}
                  </div>
                </div>
                {index < LAYERS.length - 1 && (
                  <div className="flex justify-center -my-1.5 z-10 pointer-events-none">
                    <div className="w-5 h-5 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#CD5700] shadow-2xs">
                      <ArrowDown size={11} />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right: Architectural Justification DEC-01 */}
        <div className="lg:col-span-5 flex flex-col reveal-up reveal-d3">
          <div className="apple-card rounded-2xl overflow-hidden flex-1 flex flex-col">
            <div className="bg-[#1E293B] px-5 py-3.5 text-white flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-[0.08em] uppercase">
                JUSTIFICACIÓN ARQUITECTÓNICA (DEC-01)
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#CD5700] text-[10px] font-mono font-bold">
                12 CMP
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
              {/* Carga esperada + visual bar */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1.5">
                  <Users size={13} />
                  <span>CARGA ESPERADA</span>
                </div>
                <p className="text-[13px] text-[#334155] leading-snug mb-2">
                  Diseñado para <strong>4,500 alumnos</strong> con picos de{' '}
                  <strong className="text-[#1E293B]">50 a 150 usuarios concurrentes</strong>.
                </p>
                <div className="p-2.5 rounded-xl bg-[#F4F6F8] border border-[#E2E8F0]">
                  <div className="flex justify-between text-[10.5px] font-semibold text-[#64748B] mb-1">
                    <span>Concurrencia pico</span>
                    <span className="font-mono text-[#1E293B] font-bold">50–150 req/s</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#E2E8F0] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#1E293B] via-[#CD5700] to-[#F1A46A] bar-grow"
                      style={{ width: '68%' }}
                    />
                  </div>
                </div>
              </div>

              {/* Viabilidad de equipo y costo */}
              <div>
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1.5">
                  <Wallet size={13} />
                  <span>VIABILIDAD DE EQUIPO Y COSTO</span>
                </div>
                <p className="text-[13px] text-[#334155] leading-snug">
                  Monolito modular ideal para <strong>3 desarrolladores</strong> con costo de{' '}
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#059669] font-extrabold font-mono text-xs">
                    $400–$600 MXN/mes
                  </span>
                </p>
              </div>

              {/* Alternativas descartadas */}
              <div className="pt-3 border-t border-[#E2E8F0]">
                <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.08em] uppercase text-[#64748B] mb-2">
                  <Ban size={13} className="text-[#DC2626]" />
                  <span>ALTERNATIVAS DESCARTADAS</span>
                </div>
                <div className="space-y-2 text-[12.5px]">
                  <div className="px-3 py-2 rounded-xl bg-[#FEF2F2]/80 border border-[#FECACA]/70 text-[#334155]">
                    <strong className="text-[#DC2626]">Microservicios:</strong> Descartados por sobrecosto y complejidad operativa.
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#FEF2F2]/80 border border-[#FECACA]/70 text-[#334155]">
                    <strong className="text-[#DC2626]">MVC tradicional:</strong> Descartado por acoplamiento.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SlideFooter caption="Figura 2. Arquitectura en capas y DEC-01. Fuente: Paquete Arquitectónico P04 v1.0 y DDS §3." />
    </div>
  );
}
