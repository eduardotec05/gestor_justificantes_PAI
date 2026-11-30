import React, { useEffect, useState } from 'react';

/**
 * Minimalist Apple Keynote Slide Header
 */
export function SlideHeader({ eyebrow, title }) {
  return (
    <header className="w-full flex items-center justify-between gap-4 pb-3 border-b border-[#E2E8F0]/80 reveal-up reveal-d1">
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="inline-block w-5 h-[3px] rounded-full bg-[#CD5700]" />
          <span className="text-[11px] font-bold tracking-[0.12em] uppercase text-[#64748B]">
            {eyebrow}
          </span>
        </div>
        <h2 className="text-[clamp(1.5rem,2.6vw,2.25rem)] font-black tracking-[-0.035em] text-[#1E293B] leading-tight">
          {title}
        </h2>
      </div>

      <div className="hidden sm:flex items-center shrink-0 rounded-full overflow-hidden shadow-xs border border-[#E2E8F0]">
        <span className="px-3.5 py-1.5 bg-[#1E293B] text-white text-[10.5px] font-bold tracking-[0.08em]">
          UDEG · CUALTOS
        </span>
        <span className="px-3 py-1.5 bg-[#CD5700] text-white text-[10.5px] font-bold tracking-[0.08em]">
          SIJAF
        </span>
      </div>
    </header>
  );
}

/**
 * Ultra-clean single-line Keynote Footer
 */
export function SlideFooter({ note }) {
  return (
    <footer className="w-full pt-2 mt-auto flex items-center justify-between border-t border-[#E2E8F0]/70 text-[11px] text-[#64748B] reveal-up reveal-d5">
      <div className="flex items-center gap-2 font-medium">
        <span className="w-2 h-2 rounded-full bg-[#CD5700]" />
        <span>SIJAF · Equipo Code Wizards · CUAltos UdeG</span>
      </div>
      {note && <span className="text-[11px] text-[#64748B]">{note}</span>}
    </footer>
  );
}

/**
 * Animated SVG Circular Progress Ring (Apple Fitness / Keynote style)
 */
export function CircularGauge({ percent, color = '#CD5700', size = 64, strokeWidth = 5.5, children }) {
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
