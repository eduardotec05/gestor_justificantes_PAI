import React from 'react';
import { Shield, Fingerprint, Leaf, Zap, Rocket, CheckSquare, Sparkles } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';
import { useCountUp } from '../hooks/useCountUp';

export default function SlideDimensiones() {
  const hojas = useCountUp(3000, 1000);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-4">
      <SlideHeader
        eyebrow="IMPACTO EN CUALTOS"
        title="Privacidad médica, cero papel y avance sólido"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 my-auto items-stretch">
        {/* Pillar 1: Privacidad Médica */}
        <div className="apple-card rounded-3xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden reveal-up reveal-d2">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#1E293B]" />
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-lg font-extrabold text-[#1E293B]">Privacidad Médica</h3>
            <span className="px-2.5 py-1 rounded-lg bg-[#F1F5F9] text-[#1E293B] text-[10.5px] font-bold">
              Datos protegidos
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex-1 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-[#CD5700] mb-1">
              <Shield size={15} /> ACCESO PRIVADO
            </div>
            <div className="text-xl font-black text-[#1E293B]">Archivos aislados</div>
            <div className="text-xs text-[#64748B] mt-1">
              Nadie externo puede ver diagnósticos ni recetas
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex-1 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-[#CD5700] mb-1">
              <Fingerprint size={15} /> SELLO DE INTEGRIDAD
            </div>
            <div className="text-xl font-black text-[#1E293B]">Anti-alteraciones</div>
            <div className="text-xs text-[#64748B] mt-1">
              Detecta cualquier cambio en el documento original
            </div>
          </div>
        </div>

        {/* Pillar 2: Sustentabilidad */}
        <div className="apple-card rounded-3xl p-5 flex flex-col justify-between gap-4 relative overflow-hidden reveal-up reveal-d3">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#059669]" />
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-lg font-extrabold text-[#1E293B]">Campus Verde</h3>
            <span className="px-2.5 py-1 rounded-lg bg-[#ECFDF5] text-[#059669] text-[10.5px] font-bold">
              Cero papel
            </span>
          </div>

          <div className="p-4 rounded-2xl bg-[#ECFDF5]/65 border border-[#A7F3D0] flex-1 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-[#059669] mb-1">
              <Leaf size={15} /> AHORRO ANUAL
            </div>
            <div className="text-3xl font-black text-[#059669] tabular-nums">
              ~{hojas.toLocaleString('es-MX')}
            </div>
            <div className="text-xs font-semibold text-[#065F46] mt-1">
              Hojas de papel evitadas cada año
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex-1 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-bold text-[#CD5700] mb-1">
              <Zap size={15} /> ENERGÍA MÍNIMA
            </div>
            <div className="text-3xl font-black text-[#1E293B]">
              0.45 Wh
            </div>
            <div className="text-xs text-[#64748B] mt-1">
              Consumo muy ligero por cada trámite
            </div>
          </div>
        </div>

        {/* Pillar 3: Listo para Crecer */}
        <div className="apple-card rounded-3xl overflow-hidden flex flex-col reveal-up reveal-d4">
          <div className="bg-[#1E293B] px-5 py-3.5 text-white flex items-center justify-between">
            <h3 className="text-base font-extrabold">Listo para Crecer</h3>
            <span className="px-2.5 py-0.5 rounded-lg bg-[#CD5700] text-white text-[10.5px] font-bold">
              Etapa 1
            </span>
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-3">
            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
              <Rocket size={18} className="text-[#CD5700] shrink-0" />
              <div>
                <div className="text-sm font-extrabold text-[#1E293B]">Código ordenado</div>
                <div className="text-xs text-[#64748B]">Proyecto limpio y fácil de continuar</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center gap-3">
              <CheckSquare size={18} className="text-[#1E293B] shrink-0" />
              <div>
                <div className="text-sm font-extrabold text-[#1E293B]">5 módulos principales</div>
                <div className="text-xs text-[#64748B]">Documentados paso a paso</div>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] flex items-center gap-3">
              <Sparkles size={18} className="text-[#D97706] shrink-0" />
              <div>
                <div className="text-sm font-extrabold text-[#92400E]">Mejoras claras</div>
                <div className="text-xs text-[#92400E]/90">Siguientes pasos bien definidos</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SlideFooter note="Ética · Sustentabilidad · Continuidad" />
    </div>
  );
}
