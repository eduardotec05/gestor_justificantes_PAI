import React, { useState } from 'react';
import { ServerCrash, Smartphone, Database, ShieldCheck, CheckCircle2, GitBranch, Copy, Check } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';

const SPRINT_STEPS = [
  {
    num: '01',
    title: 'Despliegue de Base de Datos',
    desc: 'Despliegue de base de datos ejecutando el script /sql/schema_v1.0.sql.',
    icon: Database,
  },
  {
    num: '02',
    title: 'Implementación de HU-04 (Autenticación)',
    desc: 'Implementación de HU-04 correspondiente al módulo de autenticación y sesiones.',
    icon: ShieldCheck,
  },
  {
    num: '03',
    title: 'Desarrollo de HU-01 (Validación Cliente)',
    desc: 'Desarrollo de HU-01 integrando validación de esquemas en cliente con Yup/Zod.',
    icon: CheckCircle2,
  },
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
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="TRANSPARENCIA TÉCNICA Y CIERRE EJECUTIVO"
        title="Límites declarados hoy: colas síncronas (DEP-01) y pruebas móviles (DEP-02)"
      />

      {/* Top Grid: Technical Debt & Sprint 1 Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 my-auto items-stretch">
        {/* Left: DEP-01 & DEP-02 */}
        <div className="lg:col-span-6 flex flex-col justify-between gap-3 reveal-up reveal-d2">
          <div className="apple-card rounded-2xl p-4 flex-1 flex flex-col justify-center">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] font-mono text-xs font-extrabold">
                DEP-01
              </span>
              <h3 className="text-sm font-extrabold text-[#1E293B] flex items-center gap-1.5">
                <ServerCrash size={15} className="text-[#CD5700]" />
                Colas y Procesamiento Síncrono
              </h3>
            </div>
            <ul className="space-y-1.5 text-[12.5px] text-[#334155]">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#CD5700] shrink-0" />
                <span>
                  <strong className="text-[#1E293B]">Deuda declarada:</strong> Generación de PDF y envío de notificaciones SMTP implementados de forma síncrona.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                <span>
                  <strong className="text-[#059669]">Mitigación prevista:</strong> Desacoplamiento a colas de tareas en segundo plano post-Sprint 1.
                </span>
              </li>
            </ul>
          </div>

          <div className="apple-card rounded-2xl p-4 flex-1 flex flex-col justify-center">
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FFFBEB] text-[#D97706] border border-[#FDE68A] font-mono text-xs font-extrabold">
                DEP-02
              </span>
              <h3 className="text-sm font-extrabold text-[#1E293B] flex items-center gap-1.5">
                <Smartphone size={15} className="text-[#CD5700]" />
                Pruebas de Campo en Dispositivos Físicos
              </h3>
            </div>
            <ul className="space-y-1.5 text-[12.5px] text-[#334155]">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#CD5700] shrink-0" />
                <span>
                  <strong className="text-[#1E293B]">Deuda declarada:</strong> Pruebas de usabilidad pendientes de ejecución en dispositivos móviles físicos.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#059669] shrink-0" />
                <span>
                  <strong className="text-[#059669]">Mitigación prevista:</strong> Validación de interacción táctil y responsiva programada con usuarios reales.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right: Immediate Execution Plan Sprint 1 */}
        <div className="lg:col-span-6 flex flex-col reveal-up reveal-d3">
          <div className="apple-card rounded-2xl overflow-hidden flex-1 flex flex-col">
            <div className="bg-[#1E293B] px-5 py-3 text-white flex items-center justify-between">
              <span className="text-xs font-extrabold tracking-[0.08em] uppercase">
                PLAN DE EJECUCIÓN INMEDIATO
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#CD5700] font-mono text-[10.5px] font-bold">
                SPRINT 1 · ENERO 2027
              </span>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              {SPRINT_STEPS.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={step.num} className="flex items-start gap-3.5 relative">
                    <div className="flex flex-col items-center shrink-0">
                      <div className="w-9 h-9 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] text-[#CD5700] flex items-center justify-center font-mono text-xs font-black">
                        <Icon size={16} />
                      </div>
                      {i < SPRINT_STEPS.length - 1 && (
                        <div className="w-[2px] h-5 bg-[#E2E8F0] my-1" />
                      )}
                    </div>
                    <div className="pt-0.5">
                      <div className="text-[13.5px] font-extrabold text-[#1E293B]">
                        {i + 1}. {step.title}
                      </div>
                      <p className="text-[12px] text-[#64748B] leading-snug mt-0.5">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Executive Closing Banner (Website Dark Slate + Leonado Accent) */}
      <div className="apple-card-dark rounded-2xl px-6 py-4 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden reveal-up reveal-d4">
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-b from-[#CD5700] to-[#F1A46A]" />
        <div className="pl-2">
          <h3 className="text-lg sm:text-xl font-black tracking-tight text-white">
            Sesión Abierta a Preguntas del Jurado
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-300 mt-0.5">
            Code Wizards · DDS IEEE 1016 v1.0 · CUAltos Universidad de Guadalajara
          </p>
        </div>

        <button
          type="button"
          onClick={handleCopyRepo}
          className="group flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#CD5700] border border-white/15 transition-all cursor-pointer shrink-0"
          title="Copiar URL del repositorio"
        >
          <GitBranch size={18} className="text-[#F1A46A] group-hover:text-white transition-colors" />
          <div className="text-left">
            <div className="text-[9.5px] font-bold tracking-[0.1em] uppercase text-slate-300 group-hover:text-white/90">
              REPOSITORIO GITHUB
            </div>
            <div className="font-mono text-xs font-bold text-white">
              github.com/CodeWizards/sijaf
            </div>
          </div>
          <div className="pl-1 text-slate-300 group-hover:text-white">
            {copied ? <Check size={15} className="text-[#10B981]" /> : <Copy size={14} />}
          </div>
        </button>
      </div>

      <SlideFooter caption="Tabla 3. Registro de deudas técnicas DEP-01/02 y paquete de transferencia Sprint 1. Fuente: DDS IEEE 1016 v1.0 §7–§8." />
    </div>
  );
}
