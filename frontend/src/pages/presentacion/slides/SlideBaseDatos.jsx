import React, { useState } from 'react';
import { Database, KeyRound, ShieldCheck, HardDrive, FileCode2, Link2, Lock, CheckCircle2 } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const RELATED_ENTITIES = [
  {
    code: 'TB-07',
    table: 'tbl_evidencia_digital',
    relation: '1 : N',
    desc: 'Archivos PDF/JPG con hash de integridad SHA-256.',
    icon: ShieldCheck,
  },
  {
    code: 'TB-08',
    table: 'tbl_oficio_oficial',
    relation: '1 : 1',
    desc: 'Folio único inmutable, firma y enlace de validación QR.',
    icon: FileCode2,
  },
  {
    code: 'TB-09',
    table: 'tbl_auditoria_log',
    relation: '1 : N',
    desc: 'Registro forense inalterable de cada evento y rol.',
    icon: Lock,
  },
];

export default function SlideBaseDatos() {
  const [activeEntity, setActiveEntity] = useState('TB-07');

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="MODELO RELACIONAL (3FN) Y REGLAS SQL · POSTGRESQL 16"
        title="Nueve tablas en 3FN y un SQL ejecutable blindan las reglas del RGEPA en base de datos"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 my-auto items-stretch">
        {/* Left: Interactive Mini E/R Diagram */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3 reveal-up reveal-d2">
          {/* Core Entity TB-06 */}
          <div className="apple-card rounded-2xl overflow-hidden">
            <div className="bg-[#1E293B] px-4 py-2.5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database size={15} className="text-[#F1A46A]" />
                <span className="font-mono text-xs font-bold">
                  TB-06 tbl_solicitud_justificante
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-[#CD5700] text-[10px] font-bold tracking-wider">
                NÚCLEO OPERATIVO
              </span>
            </div>

            <div className="p-4 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FFF7ED] text-[#CD5700] font-bold border border-[#FED7AA]">
                  <KeyRound size={12} /> PK: id_solicitud
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#1E293B] font-bold border border-[#E2E8F0]">
                  <Link2 size={12} /> FK: alumno_id (1:N)
                </span>
              </div>

              {/* State machine pill flow */}
              <div className="flex items-center gap-1.5 text-[11px] font-bold pt-1">
                <span className="px-2.5 py-1 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]">
                  PENDIENTE
                </span>
                <span className="text-[#64748B]">→</span>
                <span className="px-2.5 py-1 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                  APROBADO
                </span>
                <span className="text-[#64748B]">/</span>
                <span className="px-2.5 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                  RECHAZADO
                </span>
              </div>

              <p className="text-[12px] text-[#475569] leading-snug">
                Computa las fechas de inasistencia y asocia el motivo normado del RGEPA dentro del ciclo de dictaminación institucional.
              </p>
            </div>
          </div>

          {/* Connector visual */}
          <div className="flex items-center justify-center gap-2 -my-1.5 text-[10.5px] font-mono font-bold text-[#64748B]">
            <span className="h-[1px] flex-1 bg-[#E2E8F0]" />
            <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#E2E8F0] text-[#CD5700]">
              ENTIDADES ASOCIADAS (3FN)
            </span>
            <span className="h-[1px] flex-1 bg-[#E2E8F0]" />
          </div>

          {/* Associated Entities */}
          <div className="space-y-2">
            {RELATED_ENTITIES.map((ent) => {
              const Icon = ent.icon;
              const isSelected = activeEntity === ent.code;
              return (
                <div
                  key={ent.code}
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveEntity(ent.code);
                  }}
                  className={`apple-card rounded-xl px-3.5 py-2.5 flex items-center gap-3 cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#CD5700]/40 bg-white' : ''
                  }`}
                >
                  <div className="w-8 h-8 rounded-lg bg-[#1E293B]/8 text-[#1E293B] flex items-center justify-center shrink-0">
                    <Icon size={15} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#1E293B]">
                        {ent.code} {ent.table}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#CD5700]">
                        {ent.relation}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#64748B] leading-snug">
                      {ent.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: SQL Constraints & Physical Implementation */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-2.5 reveal-up reveal-d3">
          {/* DEC-02 */}
          <div className="apple-card rounded-2xl p-3.5 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1E293B]" />
            <div className="pl-2">
              <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1">
                DEC-02 · CONTROL DE ACCESO BASE
              </div>
              <code className="block font-mono text-[13px] font-bold text-[#1E293B] bg-[#F4F6F8] px-3 py-1.5 rounded-lg border border-[#E2E8F0] mb-1">
                rol VARCHAR(20) DEFAULT &apos;ALUMNO&apos;
              </code>
              <p className="text-[11.5px] text-[#64748B]">
                Principio de menor privilegio blindado a nivel DDL en <span className="font-mono">tbl_usuario</span>.
              </p>
            </div>
          </div>

          {/* CHECK RGEPA */}
          <div className="apple-card rounded-2xl p-3.5 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CD5700]" />
            <div className="pl-2">
              <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1">
                RESTRICCIÓN TEMPORAL · RGEPA ART. 54
              </div>
              <code className="block font-mono text-[13px] font-bold text-[#1E293B] bg-[#FFF7ED] px-3 py-1.5 rounded-lg border border-[#FED7AA] mb-1">
                CHECK (dias_habiles_transcurridos &lt;= 5)
              </code>
              <p className="text-[11.5px] text-[#64748B]">
                Imposibilidad en motor para asentar registros fuera de plazo normativo.
              </p>
            </div>
          </div>

          {/* CHECK Storage */}
          <div className="apple-card rounded-2xl p-3.5 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#059669]" />
            <div className="pl-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#059669]">
                  LÍMITE DE ALMACENAMIENTO · EVIDENCIAS
                </span>
                <HardDrive size={13} className="text-[#059669]" />
              </div>
              <code className="block font-mono text-[13px] font-bold text-[#1E293B] bg-[#ECFDF5] px-3 py-1.5 rounded-lg border border-[#A7F3D0] mb-1">
                CHECK (tamano_bytes &lt;= 5242880)
              </code>
              <p className="text-[11.5px] text-[#64748B]">
                Tope de 5 MB por archivo en <span className="font-mono">tbl_evidencia_digital</span> protegiendo storage.
              </p>
            </div>
          </div>

          {/* Autonomous DDL implementation */}
          <div className="apple-card-dark rounded-2xl p-4 text-white">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-extrabold tracking-[0.08em] uppercase text-[#F1A46A]">
                IMPLEMENTACIÓN FÍSICA AUTÓNOMA
              </span>
              <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-white">
                /sql/schema_v1.0.sql
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 mb-2">
              <div className="rounded-xl bg-white/8 px-3 py-2 border border-white/10">
                <div className="text-lg font-black text-white leading-none">9 tablas</div>
                <div className="text-[11px] text-slate-300 mt-0.5">Normalizadas en 3FN</div>
              </div>
              <div className="rounded-xl bg-white/8 px-3 py-2 border border-white/10">
                <div className="text-lg font-black text-[#F1A46A] leading-none">5 índices</div>
                <div className="text-[11px] text-slate-300 mt-0.5">B-Tree (folio, código, fecha)</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-300">
              <CheckCircle2 size={13} className="text-[#10B981] shrink-0" />
              <span>Script DDL directamente ejecutable en pipeline de base de datos PostgreSQL 16.</span>
            </div>
          </div>
        </div>
      </div>

      <SlideFooter caption="Figura 3. Núcleo E/R 3FN y reglas SQL. Fuente: Diccionario P05 y /sql/schema_v1.0.sql v1.0." />
    </div>
  );
}
