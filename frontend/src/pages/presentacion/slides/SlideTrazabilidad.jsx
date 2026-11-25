import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, GitCommitHorizontal, Calculator } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const TRACE_NODES = [
  { role: 'REQUISITO', code: 'RF-08', sub: 'Emisión Oficio', variant: 'primary' },
  { role: 'CASO DE USO', code: 'CU-02', sub: 'Generar Oficio', variant: 'neutral' },
  { role: 'CLASE UML', code: 'CL-08', sub: 'PDFGenerator', variant: 'neutral' },
  { role: 'TABLA BD', code: 'TB-08', sub: 'justificantes', variant: 'neutral' },
  { role: 'PANTALLAS', code: 'UI-07 / UI-05', sub: 'Dictamen y Oficio', variant: 'neutral' },
  { role: 'CASO DE PRUEBA', code: 'TEST-08 (100%)', sub: 'Aprobado', variant: 'success' },
];

const ESTIMATION_ROWS = [
  {
    accent: '#1E293B',
    metric: 'Puntos de Función',
    sub: '136.08 Puntos de Función Ajustados (PFA)',
    model: '14 Factores de Complejidad (GSC)',
    modelSub: 'Matriz formal Albrecht v1.0',
    nominal: '136.08 PFA',
    nominalTag: 'BASE AJUSTADA',
    nominalColor: '#1E293B',
    range: '±20%',
    rangeSub: '108.86 a 163.30 PFA',
  },
  {
    accent: '#CD5700',
    metric: 'Esfuerzo de desarrollo',
    sub: '13.61 persona-mes (intervalo de confianza ±20%)',
    model: 'Productividad: 10 PFA / PM',
    modelSub: 'Dedicación total del equipo',
    nominal: '13.61 PM',
    nominalTag: 'VALOR CENTRAL',
    nominalColor: '#CD5700',
    range: '10.89 a 16.33 PM',
    rangeSub: 'INTERVALO ±20%',
  },
  {
    accent: '#059669',
    metric: 'Costo financiero proyectado',
    sub: '$244,944 MXN (rango paramétrico ±20%)',
    model: 'Tarifa estándar UdeG / Profesional',
    modelSub: '160 hrs/mes por desarrollador',
    nominal: '$244,944 MXN',
    nominalTag: 'PRESUPUESTO BASE',
    nominalColor: '#059669',
    range: '$195,955 a $293,933',
    rangeSub: 'MXN · RANGO PARAMÉTRICO',
  },
];

export default function SlideTrazabilidad() {
  const [hoveredNode, setHoveredNode] = useState(null);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="TRAZABILIDAD INTEGRAL Y ESTIMACIÓN FORMAL · DDS §6"
        title="Trazabilidad 10/10 sin huérfanos y estimación Albrecht de 13.61 persona-mes (±20%)"
      />

      {/* Graphic Resource: Animated 6-Node Vertical Traceability Pipeline */}
      <div className="apple-card rounded-2xl p-4 reveal-up reveal-d2">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
          <div className="flex items-center gap-2">
            <GitCommitHorizontal size={17} className="text-[#CD5700]" />
            <h3 className="text-sm font-extrabold text-[#1E293B]">
              Traza Vertical Completa (Ejemplo RF-08)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] text-[11px] font-bold">
            <CheckCircle2 size={13} />
            Integridad: Cobertura verificada de 10/10 elementos sin huérfanos ni inconsistencias
          </span>
        </div>

        <div className="flex items-center justify-between gap-1.5 overflow-x-auto pb-1">
          {TRACE_NODES.map((node, idx) => {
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
                  className={`flex-1 min-w-[118px] rounded-xl px-2.5 py-2.5 text-center border transition-all duration-300 ${baseClass} ${
                    isHighlighted ? 'scale-105 shadow-md' : ''
                  }`}
                >
                  <div
                    className={`text-[9px] font-bold tracking-wider uppercase ${
                      node.variant === 'neutral' ? 'text-[#64748B]' : 'text-white/75'
                    }`}
                  >
                    {node.role}
                  </div>
                  <div className="font-mono text-xs font-extrabold my-0.5">
                    {node.code}
                  </div>
                  <div
                    className={`text-[10.5px] ${
                      node.variant === 'neutral' ? 'text-[#475569]' : 'text-white/90'
                    }`}
                  >
                    {node.sub}
                  </div>
                </div>
                {idx < TRACE_NODES.length - 1 && (
                  <ArrowRight
                    size={15}
                    className="text-[#CD5700] shrink-0 pulse-flow"
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Tabla 2: Estimación Metodológica Albrecht 1979 */}
      <div className="apple-card rounded-2xl overflow-hidden reveal-up reveal-d3 my-auto">
        <div className="bg-[#1E293B] px-5 py-2.5 text-white grid grid-cols-12 items-center text-[10.5px] font-extrabold tracking-[0.08em] uppercase">
          <div className="col-span-4 flex items-center gap-2">
            <Calculator size={13} className="text-[#F1A46A]" />
            <span>TABLA 2 · ESTIMACIÓN ALBRECHT 1979</span>
          </div>
          <div className="col-span-3">MODELO / BASE CÁLCULO</div>
          <div className="col-span-2 text-right">VALOR NOMINAL</div>
          <div className="col-span-3 text-right">INTERVALO (±20%)</div>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {ESTIMATION_ROWS.map((row) => (
            <div
              key={row.metric}
              className="grid grid-cols-12 items-center px-5 py-3.5 relative hover:bg-[#F8FAFC] transition-colors"
            >
              <div
                className="absolute left-0 top-0 bottom-0 w-1.5"
                style={{ backgroundColor: row.accent }}
              />
              <div className="col-span-4 pr-3">
                <div className="text-[13.5px] font-extrabold text-[#1E293B]">
                  {row.metric}
                </div>
                <div className="text-[11.5px] text-[#64748B]">{row.sub}</div>
              </div>

              <div className="col-span-3 pr-2">
                <div className="text-[12.5px] font-semibold text-[#334155]">
                  {row.model}
                </div>
                <div className="text-[11px] italic text-[#64748B]">
                  {row.modelSub}
                </div>
              </div>

              <div className="col-span-2 text-right">
                <div
                  className="font-mono text-base font-black leading-tight"
                  style={{ color: row.nominalColor }}
                >
                  {row.nominal}
                </div>
                <div className="text-[9.5px] font-bold tracking-wider uppercase text-[#64748B]">
                  {row.nominalTag}
                </div>
              </div>

              <div className="col-span-3 text-right pl-2">
                <div className="font-mono text-xs font-extrabold text-[#1E293B]">
                  {row.range}
                </div>
                <div className="text-[10px] font-mono text-[#CD5700] font-semibold">
                  {row.rangeSub}
                </div>
                {/* Visual confidence range bar */}
                <div className="mt-1.5 ml-auto w-28 h-1.5 rounded-full bg-[#E2E8F0] relative overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 left-[15%] right-[15%] rounded-full"
                    style={{ backgroundColor: row.accent, opacity: 0.75 }}
                  />
                  <div
                    className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-white"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <SlideFooter caption="Tabla 2. Traza RF-08 y estimación Albrecht. Fuente: Matriz P07 v1.0 y CodeWizards_SIJAF_Estimacion_v1.0." />
    </div>
  );
}
