import React, { useState } from 'react';
import { Mail, Smartphone, Database, ShieldCheck, CheckCircle2, GitBranch, Copy, Check, ArrowRight } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const NEXT_STEPS = [
  { num: '01', title: 'Base de datos MongoDB', sub: 'Dejar listas las colecciones oficiales', icon: Database },
  { num: '02', title: 'Inicio de sesión seguro', sub: 'Acceso para estudiantes y coordinación', icon: ShieldCheck },
  { num: '03', title: 'Registro de justificantes', sub: 'Formulario con revisión automática de fechas', icon: CheckCircle2 },
];

export default function SlideCierre() {
  const [copied, setCopied] = useState(false);

  const handleCopyRepo = (e) => {
    e.stopPropagation();
    navigator.clipboard?.writeText('https://github.com/CodeWizards/sijaf').catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="PRÓXIMOS PASOS Y CIERRE"
        title="Mejoras previstas y plan de arranque"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 my-auto items-stretch">
        {/* Left: Honest Current Limits & Planned Improvements */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3.5 reveal-up reveal-d2">
          <div className="apple-card rounded-3xl p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-xs font-extrabold">
                  Mejora 1
                </span>
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  Envío de correos y PDFs
                </h3>
              </div>
              <Mail size={17} className="text-[#CD5700]" />
            </div>

            <div className="flex items-center gap-2.5 flex-wrap pt-1">
              <span className="px-3 py-1.5 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#334155]">
                Hoy: Se procesan al momento
              </span>
              <ArrowRight size={14} className="text-[#CD5700]" />
              <span className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#059669]">
                Sigue: Envío automático sin espera
              </span>
            </div>
          </div>

          <div className="apple-card rounded-3xl p-5 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] text-xs font-extrabold">
                  Mejora 2
                </span>
                <h3 className="text-base font-extrabold text-[#1E293B]">
                  Uso desde el celular
                </h3>
              </div>
              <Smartphone size={17} className="text-[#CD5700]" />
            </div>

            <div className="flex items-center gap-2.5 flex-wrap pt-1">
              <span className="px-3 py-1.5 rounded-xl bg-[#F1F5F9] text-xs font-bold text-[#334155]">
                Hoy: Probado en computadora
              </span>
              <ArrowRight size={14} className="text-[#CD5700]" />
              <span className="px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#059669]">
                Sigue: Pruebas en teléfono con alumnos
              </span>
            </div>
          </div>
        </div>

        {/* Right: Clear Next Steps */}
        <div className="lg:col-span-6 flex flex-col reveal-up reveal-d3">
          <div className="apple-card rounded-3xl overflow-hidden flex-1 flex flex-col">
            <div className="bg-[#1E293B] px-5 py-3.5 text-white flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-[0.08em] uppercase">
                PLAN DE ARRANQUE
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#CD5700] text-[10.5px] font-bold">
                ENERO 2027
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-2">
              {NEXT_STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={step.num} className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#CD5700] flex items-center justify-center shrink-0">
                      <Icon size={17} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-extrabold text-[#1E293B]">
                        {i + 1}. {step.title}
                      </div>
                      <div className="text-xs text-[#64748B]">{step.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Closing Banner */}
      <div className="apple-card-dark rounded-3xl px-6 py-4 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden reveal-up reveal-d4">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-[#CD5700] to-[#F1A46A]" />
        <div className="pl-2">
          <h3 className="text-xl font-black tracking-tight text-white">
            ¿Preguntas o comentarios?
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">
            Equipo Code Wizards · CUAltos Universidad de Guadalajara
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyRepo}
          className="group flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-[#CD5700] border border-white/15 transition-all cursor-pointer shrink-0"
          title="Copiar enlace del proyecto"
        >
          <GitBranch size={17} className="text-[#F1A46A] group-hover:text-white transition-colors" />
          <span className="font-mono text-xs font-bold text-white">
            github.com/CodeWizards/sijaf
          </span>
          <span className="text-slate-300 group-hover:text-white">
            {copied ? <Check size={15} className="text-[#10B981]" /> : <Copy size={14} />}
          </span>
        </button>
      </div>

      <SlideFooter note="Gracias por su atención" />
    </div>
  );
}
