import React, { useState } from 'react';
import { Database, Users, ShieldCheck, FileText, History, CheckCircle2, Lock, CalendarCheck, HardDrive } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const COLLECTIONS = [
  {
    name: 'Usuarios y Carreras',
    desc: 'Perfiles de estudiantes y coordinadores',
    tag: 'Cuentas',
    icon: Users,
  },
  {
    name: 'Comprobantes Médicos',
    desc: 'Recetas protegidas con sello digital',
    tag: 'Evidencias',
    icon: ShieldCheck,
  },
  {
    name: 'Oficios y Bitácora',
    desc: 'Folios QR e historial de quién aprobó',
    tag: 'Respaldo',
    icon: History,
  },
];

export default function SlideBaseDatos() {
  const [selected, setSelected] = useState('Usuarios y Carreras');

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="BASE DE DATOS · MONGODB"
        title="Información ordenada y segura en MongoDB"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-auto items-stretch">
        {/* Left: Visual MongoDB Collections Hub */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3 reveal-up reveal-d2">
          <div className="apple-card rounded-3xl overflow-hidden">
            <div className="bg-[#1E293B] px-5 py-3 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Database size={16} className="text-[#10B981]" />
                <span className="text-xs font-extrabold tracking-wide">
                  COLECCIÓN CENTRAL · SOLICITUDES
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#059669] text-[10px] font-bold">
                MongoDB
              </span>
            </div>

            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#FFF7ED] text-[#CD5700] border border-[#FED7AA]">
                  <FileText size={13} /> Folio único
                </span>
                <span className="px-3 py-1 rounded-xl bg-[#F1F5F9] text-[#1E293B] border border-[#E2E8F0]">
                  Alumno + Materias + Fechas
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold pt-1">
                <span className="px-3 py-1 rounded-full bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A]">
                  Pendiente
                </span>
                <span className="text-[#94A3B8]">→</span>
                <span className="px-3 py-1 rounded-full bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0]">
                  Aprobado
                </span>
                <span className="text-[#94A3B8]">/</span>
                <span className="px-3 py-1 rounded-full bg-[#FEF2F2] text-[#DC2626] border border-[#FECACA]">
                  Rechazado
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {COLLECTIONS.map((col) => {
              const Icon = col.icon;
              const isSelected = selected === col.name;
              return (
                <div
                  key={col.name}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelected(col.name);
                  }}
                  className={`apple-card rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected ? 'ring-2 ring-[#CD5700]/40 bg-white' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#1E293B]/8 text-[#1E293B] flex items-center justify-center shrink-0">
                      <Icon size={16} />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#1E293B]">{col.name}</div>
                      <div className="text-xs text-[#64748B]">{col.desc}</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#CD5700]">
                    {col.tag}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Automatic Protections in Plain Language */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3 reveal-up reveal-d3">
          <div className="apple-card rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#1E293B]" />
            <div className="ml-2 w-10 h-10 rounded-xl bg-[#F1F5F9] text-[#1E293B] flex items-center justify-center shrink-0">
              <Lock size={18} />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#64748B]">
                PERMISOS SEGUROS
              </div>
              <div className="text-sm font-extrabold text-[#1E293B]">
                Cada cuenta ve solo lo que le toca
              </div>
              <div className="text-xs text-[#64748B]">
                Todo usuario nuevo inicia como estudiante por seguridad
              </div>
            </div>
          </div>

          <div className="apple-card rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#CD5700]" />
            <div className="ml-2 w-10 h-10 rounded-xl bg-[#FFF7ED] text-[#CD5700] flex items-center justify-center shrink-0">
              <CalendarCheck size={18} />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700]">
                CANDADO DE FECHAS
              </div>
              <div className="text-sm font-extrabold text-[#1E293B]">
                Bloqueo automático después de 5 días
              </div>
              <div className="text-xs text-[#64748B]">
                Impide guardar justificantes fuera del plazo oficial
              </div>
            </div>
          </div>

          <div className="apple-card rounded-2xl p-4 flex items-center gap-4 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#059669]" />
            <div className="ml-2 w-10 h-10 rounded-xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center shrink-0">
              <HardDrive size={18} />
            </div>
            <div>
              <div className="text-[10.5px] font-extrabold tracking-[0.08em] uppercase text-[#059669]">
                ARCHIVOS LIGEROS
              </div>
              <div className="text-sm font-extrabold text-[#1E293B]">
                Máximo 5 MB por receta médica
              </div>
              <div className="text-xs text-[#64748B]">
                Fotos y PDFs cargan rápido sin saturar el servidor
              </div>
            </div>
          </div>

          <div className="apple-card-dark rounded-3xl p-4 text-white flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div>
                <div className="text-2xl font-black leading-none text-[#10B981]">MongoDB</div>
                <div className="text-[11px] text-slate-300 mt-0.5">Flexible y veloz</div>
              </div>
              <div className="w-[1px] h-8 bg-white/15" />
              <div>
                <div className="text-2xl font-black text-[#F1A46A] leading-none">&lt; 1 seg</div>
                <div className="text-[11px] text-slate-300 mt-0.5">Búsqueda por folio</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 text-white">
              <CheckCircle2 size={13} className="text-[#10B981]" />
              En operación
            </span>
          </div>
        </div>
      </div>

      <SlideFooter note="Base de datos documental MongoDB" />
    </div>
  );
}
