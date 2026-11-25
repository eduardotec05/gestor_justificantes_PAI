import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, LayoutGrid, X } from 'lucide-react';
import './presentation.css';

import SlidePortada from './slides/SlidePortada';
import SlideDiagnostico from './slides/SlideDiagnostico';
import SlideAlcance from './slides/SlideAlcance';
import SlideArquitectura from './slides/SlideArquitectura';
import SlideBaseDatos from './slides/SlideBaseDatos';
import SlideUsabilidad from './slides/SlideUsabilidad';
import SlideTrazabilidad from './slides/SlideTrazabilidad';
import SlideDimensiones from './slides/SlideDimensiones';
import SlideCierre from './slides/SlideCierre';

const SLIDES = [
  { id: 'portada', title: 'Portada · SIJAF', tag: 'Inicio', Component: SlidePortada },
  { id: 'diagnostico', title: 'Diagnóstico y Problemática', tag: 'RGEPA Art. 54', Component: SlideDiagnostico },
  { id: 'alcance', title: 'Alcance y Requisitos Críticos', tag: 'RF-04 · 08 · 10', Component: SlideAlcance },
  { id: 'arquitectura', title: 'Arquitectura en 4 Capas', tag: 'DEC-01', Component: SlideArquitectura },
  { id: 'basedatos', title: 'Modelo Relacional 3FN y SQL', tag: 'PostgreSQL 16', Component: SlideBaseDatos },
  { id: 'usabilidad', title: 'Validación de Usabilidad', tag: 'Paquete P06-F', Component: SlideUsabilidad },
  { id: 'trazabilidad', title: 'Trazabilidad y Estimación', tag: 'Albrecht 1979', Component: SlideTrazabilidad },
  { id: 'dimensiones', title: 'Dimensiones Institucionales', tag: 'DDS §7–§8', Component: SlideDimensiones },
  { id: 'cierre', title: 'Transparencia y Cierre', tag: 'Sprint 1', Component: SlideCierre },
];

const ORB_POSITIONS = [
  { top: '-12%', left: '-8%', bottom: '-14%', right: '-8%' },
  { top: '-10%', left: '55%', bottom: '-18%', right: '50%' },
  { top: '4%', left: '-12%', bottom: '-10%', right: '-6%' },
  { top: '-14%', left: '30%', bottom: '-12%', right: '-10%' },
  { top: '10%', left: '62%', bottom: '-16%', right: '40%' },
  { top: '-10%', left: '-6%', bottom: '-14%', right: '10%' },
  { top: '-12%', left: '45%', bottom: '-12%', right: '-8%' },
  { top: '8%', left: '-10%', bottom: '-16%', right: '25%' },
  { top: '-14%', left: '20%', bottom: '-12%', right: '-6%' },
];

export default function PresentationView() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState('next');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showOverview, setShowOverview] = useState(false);

  const wheelLockRef = useRef(false);
  const touchStartXRef = useRef(null);

  const goTo = useCallback((index) => {
    setCurrent((prev) => {
      if (index < 0 || index >= SLIDES.length || index === prev) return prev;
      setDirection(index > prev ? 'next' : 'prev');
      return index;
    });
  }, []);

  const next = useCallback(() => goTo(current + 1), [current, goTo]);
  const prev = useCallback(() => goTo(current - 1), [current, goTo]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && showOverview) {
        setShowOverview(false);
        return;
      }
      if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setShowOverview((v) => !v);
        return;
      }
      if (showOverview) return;

      if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) {
        e.preventDefault();
        next();
      } else if (['ArrowLeft', 'Backspace', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        prev();
      } else if (e.key === 'Home') {
        e.preventDefault();
        goTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        goTo(SLIDES.length - 1);
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, prev, goTo, toggleFullscreen, showOverview]);

  const handleWheel = (e) => {
    if (showOverview || wheelLockRef.current || Math.abs(e.deltaY) < 32) return;
    wheelLockRef.current = true;
    if (e.deltaY > 0) next();
    else prev();
    setTimeout(() => {
      wheelLockRef.current = false;
    }, 650);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartXRef.current === null) return;
    const diff = touchStartXRef.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else prev();
    }
    touchStartXRef.current = null;
  };

  const ActiveSlide = SLIDES[current].Component;
  const orb = ORB_POSITIONS[current % ORB_POSITIONS.length];
  const progressPct = ((current + 1) / SLIDES.length) * 100;

  return (
    <div
      className="keynote-root relative w-screen h-screen overflow-hidden flex flex-col"
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top ultra-thin Apple progress hairline */}
      <div className="fixed top-0 left-0 right-0 h-[3px] bg-[#E2E8F0]/70 z-50">
        <div
          className="h-full bg-gradient-to-r from-[#1E293B] via-[#CD5700] to-[#F1A46A] transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Ambient website-colored glows (#F1A46A + #1E293B) */}
      <div
        className="keynote-orb w-[440px] h-[440px] opacity-30 mix-blend-multiply"
        style={{ backgroundColor: '#F1A46A', top: orb.top, left: orb.left }}
      />
      <div
        className="keynote-orb w-[460px] h-[460px] opacity-[0.14] mix-blend-multiply"
        style={{ backgroundColor: '#1E293B', bottom: orb.bottom, right: orb.right }}
      />

      {/* Main Slide Canvas */}
      <main className="relative z-10 flex-1 w-full max-w-[1360px] mx-auto px-5 sm:px-9 md:px-12 pt-5 pb-16 flex flex-col min-h-0">
        <div
          key={SLIDES[current].id}
          className={`w-full h-full flex flex-col min-h-0 ${
            direction === 'next' ? 'slide-enter-next' : 'slide-enter-prev'
          }`}
        >
          <ActiveSlide onNext={next} />
        </div>
      </main>

      {/* Floating Apple Glass Keynote Controls */}
      <nav
        aria-label="Controles de presentación"
        className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white/95 backdrop-blur-xl border border-[#E2E8F0] shadow-[0_10px_30px_-10px_rgba(30,41,59,0.22)] transition-all duration-300 opacity-75 hover:opacity-100"
      >
        <button
          type="button"
          onClick={prev}
          disabled={current === 0}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E293B] hover:bg-[#F4F6F8] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-default"
          title="Diapositiva anterior (←)"
        >
          <ChevronLeft size={16} />
        </button>

        {/* Progress Dots */}
        <div className="flex items-center gap-1.5 px-1">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(idx)}
              title={`${idx + 1}. ${s.title}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === current
                  ? 'w-6 bg-[#CD5700]'
                  : 'w-1.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
              }`}
            />
          ))}
        </div>

        <span className="font-mono text-[11px] font-bold text-[#64748B] px-1 tabular-nums">
          {String(current + 1).padStart(2, '0')}/{String(SLIDES.length).padStart(2, '0')}
        </span>

        <button
          type="button"
          onClick={next}
          disabled={current === SLIDES.length - 1}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E293B] hover:bg-[#F4F6F8] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-default"
          title="Siguiente diapositiva (→)"
        >
          <ChevronRight size={16} />
        </button>

        <div className="w-[1px] h-4 bg-[#E2E8F0] mx-0.5" />

        <button
          type="button"
          onClick={() => setShowOverview(true)}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E293B] hover:bg-[#F4F6F8] hover:text-[#CD5700] transition-colors cursor-pointer"
          title="Vista general de diapositivas (G)"
        >
          <LayoutGrid size={14} />
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          className="w-7 h-7 rounded-full flex items-center justify-center text-[#1E293B] hover:bg-[#F4F6F8] hover:text-[#CD5700] transition-colors cursor-pointer"
          title="Pantalla completa (F)"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </button>
      </nav>

      {/* Apple Keynote Light Table Overview Modal */}
      {showOverview && (
        <div
          className="fixed inset-0 z-50 bg-[#1E293B]/65 backdrop-blur-md flex items-center justify-center p-6"
          onClick={() => setShowOverview(false)}
        >
          <div
            className="w-full max-w-4xl bg-[#F4F6F8] rounded-3xl p-6 shadow-2xl border border-white/40"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-[11px] font-bold tracking-[0.1em] uppercase text-[#CD5700]">
                  MESA DE LUZ · KEYNOTE
                </span>
                <h3 className="text-xl font-extrabold text-[#1E293B]">
                  Navegación rápida ({SLIDES.length} diapositivas)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOverview(false)}
                className="w-9 h-9 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#1E293B] hover:text-[#CD5700] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    goTo(idx);
                    setShowOverview(false);
                  }}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    idx === current
                      ? 'bg-[#1E293B] text-white border-[#1E293B] shadow-lg'
                      : 'bg-white text-[#1E293B] border-[#E2E8F0] hover:border-[#CD5700]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span
                      className={`font-mono text-xs font-extrabold ${
                        idx === current ? 'text-[#F1A46A]' : 'text-[#CD5700]'
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        idx === current
                          ? 'bg-white/15 text-white'
                          : 'bg-[#F4F6F8] text-[#64748B]'
                      }`}
                    >
                      {s.tag}
                    </span>
                  </div>
                  <div className="text-sm font-bold leading-snug">{s.title}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
