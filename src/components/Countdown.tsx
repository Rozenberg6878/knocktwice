'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { holidayOffer, offerEnd } from '@/config/promotions';

const noop = () => () => {};
/** False on the server and during hydration, true afterwards. */
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

function useNow(paused: boolean) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [paused]);
  return now;
}

const parts = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
};
const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Live countdown to the real end of the holiday offer. Screen readers get the
 * end date as plain text; the ticking digits are hidden from them. A Pause
 * button stops the movement (WCAG 2.2.2).
 */
export function Countdown({ size = 'sm', className = '' }: { size?: 'sm' | 'lg'; className?: string }) {
  const mounted = useMounted();
  const [paused, setPaused] = useState(false);
  const now = useNow(paused);
  const left = offerEnd() - now;
  if (mounted && left <= 0) return <span className={className}>This offer has ended.</span>;
  const p = parts(left);
  const unit = size === 'lg' ? 'min-w-[4.5rem] px-3 py-3 sm:min-w-[5.5rem]' : 'min-w-[2.6rem] px-1.5 py-1';
  const num = size === 'lg' ? 'text-[2.2rem] sm:text-[2.8rem]' : 'text-[1.05rem]';
  const lbl = size === 'lg' ? 'text-[0.75rem]' : 'text-[0.6rem]';
  const cells: [number, string][] = [[p.d, 'days'], [p.h, 'hrs'], [p.m, 'min'], [p.s, 'sec']];
  return (
    <span className={`inline-flex flex-wrap items-center gap-2 ${className}`}>
      <span className="sr-only">Offer ends {holidayOffer.endsLabel}, Toronto time.</span>
      <span aria-hidden="true" className="inline-flex gap-1.5">
        {cells.map(([n, l]) => (
          <span key={l} className={`flex flex-col items-center rounded-[2px] bg-ink/90 text-ivory ${unit}`}>
            <span className={`font-serif leading-none tabular-nums ${num}`}>{mounted ? pad(n) : '--'}</span>
            <span className={`mt-1 uppercase tracking-[0.14em] text-brass-light ${lbl}`}>{l}</span>
          </span>
        ))}
      </span>
      {size === 'lg' && (
        <button type="button" className="btn btn-secondary !min-h-[2.75rem] !py-2 text-[0.9rem]" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
          {paused ? 'Resume timer' : 'Pause timer'}
        </button>
      )}
    </span>
  );
}
