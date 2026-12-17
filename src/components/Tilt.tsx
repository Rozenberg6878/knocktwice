'use client';

import { useRef, type ReactNode } from 'react';

/**
 * Tilts its contents in 3D towards the pointer (mouse or trackpad only).
 * Does nothing for touch, keyboard, or visitors who prefer reduced motion.
 */
export function Tilt({ children, className = '', max = 7 }: { children: ReactNode; className?: string; max?: number }) {
  const inner = useRef<HTMLDivElement>(null);
  const ok = () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches;

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = inner.current;
    if (!el || !ok()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transition = 'transform 80ms linear';
    el.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateZ(12px)`;
  };
  const leave = () => {
    const el = inner.current;
    if (!el) return;
    el.style.transition = 'transform 600ms cubic-bezier(.2,.8,.2,1)';
    el.style.transform = '';
  };

  return (
    <div className={className} style={{ perspective: '700px' }} onPointerMove={move} onPointerLeave={leave}>
      <div ref={inner} style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
        {children}
      </div>
    </div>
  );
}
