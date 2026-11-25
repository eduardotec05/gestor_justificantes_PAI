import React, { useState } from 'react';
import { CheckCircle2, XCircle, UserCheck, FileCheck2, QrCode, ArrowRight, ShieldAlert, Clock, Zap } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const REQUIREMENTS = [
  {
    id: 'RF-04',
    tag: 'REGLA LEGAL',
    accent: '#1E293B',
    title: 'Validación automática del plazo legal <= 5 días hábiles conforme a RGEPA Art. 54',
    desc: 'Cálculo reactivo en interfaz y restricción en motor BD para garantizar certeza jurídica.',
    metric: '≤ 5 días hábiles',
    metricLabel: 'SLA AUTOMÁTICO',
    metricColor: '#059669',
    icon: ShieldAlert,
  },
  {
    id: 'RF-08',
    tag: 'OFICIO DIGITAL',
    accent: '#CD5700',
    title: 'Emisión automatizada de oficio PDF con folio inmutable y código QR en tiempo <= 2.0 s',
    desc: 'Generación digital con metadatos oficiales y sello verificable para coordinación.',
    metric: '≤ 2.0 s',
    metricLabel: 'TIEMPO DE RESPUESTA',
    metricColor: '#1E293B',
    icon: Zap,
  },
  {
    id: 'RF-10',
    tag: 'VALIDACIÓN DOCENTE',
    accent: '#F1A46A',
    title: 'Validación pública docente mediante escaneo de código QR sin requerir login en <= 2.0 s',
    desc: 'Consulta instantánea de autenticidad y estado de validez desde cualquier dispositivo móvil.',
    metric: '≤ 2.0 s',
    metricLabel: 'CONSULTA PÚBLICA',
    metricColor: '#059669',
    icon: QrCode,
  },
];

export default function SlideAlcance() {
  const [selectedReq, setSelectedReq] = useState('RF-08');

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="DELIMITACIÓN DE ALCANCE Y REQUISITOS CRÍTICOS"
        title="SIJAF cubre el ciclo completo alumno-coordinador-QR y excluye SIIAU y OCR"
      />

      {/* Scope In / Out Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 reveal-up reveal-d2">
        <div className="apple-card rounded-2xl p-4 border-t-[3px] border-t-[#059669]">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] text-[11px] font-extrabold tracking-wide">
              <CheckCircle2 size={13} />
              DENTRO DE ALCANCE
            </span>
            <span className="text-[11px] font-bold text-[#059669]">Esto SÍ incluye</span>
          </div>
          <ul className="space-y-1.5 text-[12.5px] text-[#334155]">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
              <span>
                <strong className="text-[#1E293B]">Flujo troncal:</strong> Registro de solicitud por el alumno y dictaminación por coordinación.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
              <span>
                <strong className="text-[#1E293B]">Resolución y verificación:</strong> Emisión de oficio digital y validación docente por código QR.
              </span>
            </li>
          </ul>
        </div>

        <div className="apple-card rounded-2xl p-4 border-t-[3px] border-t-[#DC2626]">
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] text-[11px] font-extrabold tracking-wide">
              <XCircle size={13} />
              FUERA DE ALCANCE
            </span>
            <span className="text-[11px] font-bold text-[#DC2626]">Esto NO incluye</span>
          </div>
          <ul className="space-y-1.5 text-[12.5px] text-[#334155]">
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0" />
              <span>
                <strong className="text-[#1E293B]">Base de datos SIIAU:</strong> Conexión directa a base de datos de SIIAU (sin API disponible).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#DC2626] shrink-0" />
              <span>
                <strong className="text-[#1E293B]">Reconocimiento óptico:</strong> Procesamiento automático OCR de recetas médicas.
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Graphic Resource: Visual Cycle Flow Ribbon */}
      <div className="hidden sm:flex items-center justify-between px-5 py-2.5 rounded-2xl bg-[#1E293B] text-white shadow-md reveal-up reveal-d3">
        {[
          { icon: UserCheck, label: '1. Alumno', sub: 'Solicitud + Evidencia' },
          { icon: Clock, label: '2. Motor RGEPA', sub: 'Valida ≤ 5 días' },
          { icon: FileCheck2, label: '3. Coordinación', sub: 'Dictamen + PDF' },
          { icon: QrCode, label: '4. Docente QR', sub: 'Verificación pública' },
        ].map((step, i, arr) => {
          const Icon = step.icon;
          return (
            <React.Fragment key={step.label}>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/10 text-[#F1A46A] flex items-center justify-center">
                  <Icon size={16} />
                </div>
                <div>
                  <div className="text-xs font-bold leading-tight">{step.label}</div>
                  <div className="text-[10.5px] text-slate-300">{step.sub}</div>
                </div>
              </div>
              {i < arr.length - 1 && (
                <ArrowRight size={15} className="text-[#F1A46A] pulse-flow shrink-0" />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* 3 Interactive Critical Requirements */}
      <div className="space-y-2.5 reveal-up reveal-d4">
        {REQUIREMENTS.map((req) => {
          const isSelected = selectedReq === req.id;
          const Icon = req.icon;
          return (
            <div
              key={req.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedReq(req.id);
              }}
              className={`apple-card rounded-2xl px-4 py-3 flex items-center gap-4 cursor-pointer relative overflow-hidden transition-all ${
                isSelected ? 'ring-2 ring-[#CD5700]/40 bg-white' : ''
              }`}
            >
              <div
                className="absolute left-0 top-0 bottom-0 w-1.5"
                style={{ backgroundColor: req.accent }}
              />
              <div className="pl-2 w-[96px] shrink-0">
                <div className="flex items-center gap-1.5">
                  <Icon size={14} style={{ color: req.accent }} />
                  <span className="font-mono font-extrabold text-sm text-[#1E293B]">
                    {req.id}
                  </span>
                </div>
                <span className="text-[9.5px] font-bold tracking-wider uppercase text-[#64748B] block mt-0.5">
                  {req.tag}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold text-[#1E293B] leading-snug">
                  {req.title}
                </div>
                <div className="text-[11.5px] text-[#64748B] mt-0.5">
                  {req.desc}
                </div>
              </div>

              <div className="shrink-0 text-right pl-2">
                <div
                  className="font-mono font-extrabold text-sm"
                  style={{ color: req.metricColor }}
                >
                  {req.metric}
                </div>
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-[#64748B]">
                  {req.metricLabel}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <SlideFooter caption="Tabla 1. Requisitos funcionales críticos. Fuente: ERS v1.0 y Matriz P07 v1.0." />
    </div>
  );
}
