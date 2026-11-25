import React from 'react';
import { Shield, Fingerprint, Leaf, Zap, Rocket, CheckSquare, AlertCircle } from 'lucide-react';
import { SlideHeader, SlideFooter } from '../components/SlidePrimitives';
import { useCountUp } from '../hooks/useCountUp';

export default function SlideDimensiones() {
  const hojas = useCountUp(3000, 1000);

  return (
    <div className="w-full h-full flex flex-col justify-between gap-3">
      <SlideHeader
        eyebrow="DIMENSIONES INSTITUCIONALES · DDS IEEE 1016 §7–§8"
        title="Datos médicos aislados, cero papel y Sprint 1 listo para codificar sin preguntarnos"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 my-auto items-stretch">
        {/* Pillar 1: Ética y Privacidad */}
        <div className="apple-card rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden reveal-up reveal-d2">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#1E293B]" />
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Ética y Privacidad
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-[#F1F5F9] text-[#1E293B] font-mono text-[10px] font-bold">
              LGPDPPSO
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1">
              <Shield size={13} />
              <span>CONTROL DE ACCESO ALMACENAMIENTO</span>
            </div>
            <div className="text-sm font-extrabold text-[#1E293B] mb-1">
              Permisos POSIX 600
            </div>
            <p className="text-[12px] text-[#334155] leading-snug mb-1.5">
              Archivos médicos aislados bajo permisos de sistema <code className="font-mono text-[11px] bg-white px-1.5 py-0.5 rounded border border-[#E2E8F0]">-rw-------</code>.
            </p>
            <p className="text-[11.5px] text-[#64748B] leading-snug">
              Restricción estricta a nivel OS: lectura y escritura exclusiva para el proceso de servicio, previniendo fugas entre usuarios.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex-1">
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1">
              <Fingerprint size={13} />
              <span>INTEGRIDAD CRIPTOGRÁFICA</span>
            </div>
            <div className="text-sm font-extrabold text-[#1E293B] mb-1">
              Hashes SHA-256
            </div>
            <p className="text-[12px] text-[#334155] leading-snug mb-1.5">
              Verificación de integridad mediante hashes SHA-256 en cada comprobante médico adjunto.
            </p>
            <p className="text-[11.5px] text-[#64748B] leading-snug">
              Garantiza la inmutabilidad probatoria del diagnóstico y recetas ante cualquier intento de alteración física o digital.
            </p>
          </div>
        </div>

        {/* Pillar 2: Sustentabilidad */}
        <div className="apple-card rounded-2xl p-4 flex flex-col gap-3 relative overflow-hidden reveal-up reveal-d3">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#059669]" />
          <div className="flex items-center justify-between pt-1">
            <h3 className="text-base font-extrabold text-[#1E293B]">
              Sustentabilidad
            </h3>
            <span className="px-2 py-0.5 rounded-md bg-[#ECFDF5] text-[#059669] font-mono text-[10px] font-bold">
              CERO PAPEL
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-[#ECFDF5]/60 border border-[#A7F3D0] flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#059669] mb-1">
                <Leaf size={13} />
                <span>ELIMINACIÓN DE FORMATOS FÍSICOS</span>
              </div>
              <div className="text-[clamp(2rem,3vw,2.6rem)] font-black tracking-[-0.04em] text-[#059669] tabular-nums leading-none my-1">
                ~{hojas.toLocaleString('es-MX')}
              </div>
              <div className="text-xs font-extrabold text-[#1E293B] mb-1">
                Hojas de papel evitadas al año
              </div>
            </div>
            <p className="text-[11.5px] text-[#475569] leading-snug">
              Reducción estimada al sustituir oficios impresos, solicitudes y copias por dictámenes digitales con QR.
            </p>
          </div>

          <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700] mb-1">
                <Zap size={13} />
                <span>EFICIENCIA DE INFRAESTRUCTURA</span>
              </div>
              <div className="text-[clamp(1.8rem,2.7vw,2.3rem)] font-black tracking-[-0.04em] text-[#1E293B] font-mono leading-none my-1">
                &lt;= 0.45 Wh
              </div>
              <div className="text-xs font-extrabold text-[#1E293B] mb-1">
                Consumo por sesión de trámite
              </div>
            </div>
            <p className="text-[11.5px] text-[#64748B] leading-snug">
              Arquitectura reactiva ligera FastAPI + Vite SPA sin sobrecarga distribuida ni procesamiento redundante.
            </p>
          </div>
        </div>

        {/* Pillar 3: Transferencia Tecnológica */}
        <div className="apple-card rounded-2xl overflow-hidden flex flex-col reveal-up reveal-d4">
          <div className="bg-[#1E293B] px-4 py-3 text-white flex items-center justify-between">
            <h3 className="text-sm font-extrabold">Transferencia Tecnológica</h3>
            <span className="px-2 py-0.5 rounded-md bg-[#CD5700] text-white font-mono text-[10px] font-bold">
              SPRINT 1
            </span>
          </div>

          <div className="p-4 flex-1 flex flex-col justify-between gap-2.5">
            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#CD5700]">
                <Rocket size={13} />
                <span>READY FOR CODE</span>
              </div>
              <div className="text-sm font-extrabold text-[#1E293B] mt-0.5">
                Repositorio estructurado
              </div>
              <p className="text-[11.5px] text-[#64748B]">
                Listo para codificación inmediata.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#1E293B]">
                <CheckSquare size={13} />
                <span>ESPECIFICACIÓN DE HISTORIAS</span>
              </div>
              <div className="text-sm font-extrabold text-[#1E293B] mt-0.5">
                HU-01 a HU-05 Detalladas
              </div>
              <p className="text-[11.5px] text-[#475569] leading-snug mt-0.5">
                Completamente detalladas con Definición de Terminado (DoD) de 6 puntos: criterios de aceptación, pruebas unitarias, SQL verificado y linting.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A]">
              <div className="flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.08em] uppercase text-[#D97706]">
                <AlertCircle size={13} />
                <span>DEUDA TÉCNICA IDENTIFICADA</span>
              </div>
              <div className="text-sm font-extrabold text-[#92400E] mt-0.5">
                Compromisos DEP-01 a DEP-04
              </div>
              <p className="text-[11.5px] text-[#92400E]/90 leading-snug mt-0.5">
                Límites declarados y mitigación planificada sin deuda invisible.
              </p>
            </div>
          </div>
        </div>
      </div>

      <SlideFooter caption="Tabla 3. Decisiones de ética, energía y transferencia. Fuente: DDS IEEE 1016 v1.0 §7–§8." />
    </div>
  );
}
