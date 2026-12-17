'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Framing, HomeModel, ModelQty } from './three/homeModel';
import { PackageScene } from './PackageScenes';

/**
 * 3D model of a home with the chosen equipment on it. three.js is bundled
 * and self-hosted, and only downloads when the model scrolls near view.
 * Reduced motion gets a still view; without JavaScript or WebGL the
 * `fallback` (a line drawing) stays in place.
 */
export function HomeModel3D({
  qty,
  framing = 'house',
  interactive = false,
  label,
  className = '',
  fallback,
}: {
  qty: ModelQty;
  framing?: Framing;
  interactive?: boolean;
  label: string;
  className?: string;
  fallback?: ReactNode;
}) {
  const host = useRef<HTMLDivElement>(null);
  const model = useRef<HomeModel | null>(null);
  const latest = useRef(qty);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    const start = async () => {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
      const [THREE, { createHomeModel }] = await Promise.all([import('three'), import('./three/homeModel')]);
      if (cancelled) return;
      model.current = createHomeModel(THREE, el, { framing, interactive, onReady: () => setReady(true) });
      model.current.setQty(latest.current);
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      model.current?.dispose();
      model.current = null;
    };
  }, [framing, interactive]);

  const key = JSON.stringify(qty);
  useEffect(() => {
    latest.current = JSON.parse(key) as ModelQty;
    model.current?.setQty(latest.current);
  }, [key]);

  return (
    <div ref={host} className={`relative ${interactive ? 'cursor-grab active:cursor-grabbing' : ''} ${className}`} role="img" aria-label={label}>
      <div className={`pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-ivory transition-opacity duration-700 ${ready ? 'opacity-0' : 'opacity-100'}`} aria-hidden="true">
        {fallback ?? <PackageScene id="whole-home" className="h-auto w-full max-w-[30rem] opacity-80" />}
      </div>
    </div>
  );
}
