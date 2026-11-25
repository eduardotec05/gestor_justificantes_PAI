import React, { useEffect, useState } from 'react';

/**
 * Consistent Apple Minimalist Slide Header with Institutional Pills
 */
export function SlideHeader({ eyebrow, title }) {
  return (
    <header className="w-full flex items-start justify-between gap-4 pb-3 border-b border-[#E2E8F0] reveal-up reveal-d1">
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 mb-1">
          <span className="inline-block w-6 h-[3px] rounded-full bg-[#CD5700]" />
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#64748B]">
            {eyebrow}
          </span>
        </div>
        <h2 className="text-[clamp(1.25rem,2.15vw,1.85rem)] font-extrabold tracking-[-0.03em] text-[#1E293B] leading-tight">
          {title}
        </h2>
      </div>

      <div className="hidden sm:flex items-center shrink-0 rounded-full overflow-hidden shadow-sm border border-[#E2E8F0]">
        <span className="px-3.5 py-1.5 bg-[#1E293B] text-white text-[11px] font-bold tracking-[0.08em]">
          UDEG · CUALTOS · SIJAF
        </span>
        <span className="px-3 py-1.5 bg-[#CD5700] text-white text-[11px] font-bold tracking-[0.06em] font-mono">
          IEEE 1016
        </span>
      </div>
    </header>
  );
}

/**
 * Consistent Institutional Footer Caption
 */
export function SlideFooter({ caption }) {
  return (
    <footer className="w-full pt-2.5 mt-auto reveal-up reveal-d5">
      {caption && (
        <p className="text-center text-[11.5px] italic text-[#64748B] mb-2">
          {caption}
        </p>
      )}
      <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]/90 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-2 font-medium">
          <span className="w-2 h-2 rounded-full bg-[#CD5700]" />
          <span>SIJAF · CUAltos Universidad de Guadalajara · Equipo Code Wizards</span>
        </div>
        <span className="font-semibold text-[#475569]">
          Defensa DDS IEEE 1016 v1.0 · Jurado Evaluador
        </span>
      </div>
    </footer>
  );
}

/**
 * Animated SVG Circular Progress Ring (Apple Fitness / Keynote style)
 */
export function CircularGauge({ percent, color = '#CD5700', size = 56, strokeWidth = 5, children }) {
  const [animatedPercent, setAnimatedPercent] = useState(0);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (animatedPercent / 100) * circumference;

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPercent(percent), 120);
    return () => clearTimeout(timer);
  }, [percent]);

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.16, 1, 0.3, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
