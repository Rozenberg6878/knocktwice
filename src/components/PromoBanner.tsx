'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { holidayOffer, offerEnd } from '@/config/promotions';
import { Countdown } from './Countdown';

const KEY = 'kt-promo-dismissed';
const read = () => {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
};
const noop = () => () => {};

/** Site-wide strip above the header. Hides itself after the deadline or when closed. */
export function PromoBanner() {
  const storedDismissed = useSyncExternalStore(noop, read, () => false);
  const [closed, setClosed] = useState(false);
  const ended = useSyncExternalStore(noop, () => Date.now() >= offerEnd(), () => false);
  if (!holidayOffer.enabled || ended || closed || storedDismissed) return null;
  return (
    <aside aria-label={holidayOffer.name} className="relative z-[60] bg-brass-light text-ink">
      <div className="wrap flex flex-wrap items-center justify-center gap-x-5 gap-y-2 py-2 pr-12 text-center text-[0.95rem]">
        <p className="font-bold">
          {holidayOffer.name}: unlock {holidayOffer.percentOff}% off all labour
          <span className="font-normal"> · ends {holidayOffer.endsLabel.replace(/, \d{4} at .*/, '')}</span>
        </p>
        <Countdown />
        <Link href="/#holiday-offer" className="font-bold underline underline-offset-4">
          Knock to unlock
        </Link>
      </div>
      <button
        type="button"
        className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-[1.4rem] leading-none"
        aria-label="Close holiday offer banner"
        onClick={() => {
          setClosed(true);
          try {
            sessionStorage.setItem(KEY, '1');
          } catch {}
        }}
      >
        ×
      </button>
    </aside>
  );
}
