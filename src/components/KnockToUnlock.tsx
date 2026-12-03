'use client';

import Link from 'next/link';
import { useId, useRef, useState, useSyncExternalStore } from 'react';
import { business } from '@/config/business';
import { integrations } from '@/config/integrations';
import { holidayOffer } from '@/config/promotions';
import { sendViaWeb3Forms } from '@/lib/web3forms';

export const UNLOCK_KEY = 'kt-holiday-unlocked';

const readUnlocked = () => {
  try {
    return localStorage.getItem(UNLOCK_KEY) === '1';
  } catch {
    return false;
  }
};
const noop = () => () => {};
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const consentText = `Yes, email me ${business.name} offers and tips. I can unsubscribe at any time.`;

function Wreath() {
  // Original festive wreath with a brass ring knocker in the middle.
  const leaves = Array.from({ length: 18 }, (_, i) => i * 20);
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
      {leaves.map((a) => (
        <g key={a} transform={`rotate(${a} 60 60)`}>
          <ellipse cx="60" cy="17" rx="7" ry="13" fill="#2f5d3a" transform="rotate(28 60 17)" />
          <ellipse cx="60" cy="17" rx="5" ry="10" fill="#3f7a4c" transform="rotate(-24 60 17)" />
        </g>
      ))}
      {[30, 110, 190, 270].map((a) => (
        <circle key={a} cx={60 + 42 * Math.cos((a * Math.PI) / 180)} cy={60 + 42 * Math.sin((a * Math.PI) / 180)} r="4.5" fill="#b8342a" />
      ))}
      <path d="M48 98 L60 90 L72 98 L66 112 L60 102 L54 112 Z" fill="#b8342a" />
      <circle cx="60" cy="52" r="5" fill="#d2b77f" />
      <circle cx="60" cy="72" r="15" fill="none" stroke="#d2b77f" strokeWidth="5" className="knocker-ring" />
    </svg>
  );
}

/**
 * "Knock twice to unlock": the visitor drops their email through the
 * letterbox, the door knocks twice and swings open on the holiday price.
 */
export function KnockToUnlock() {
  const stored = useSyncExternalStore(noop, readUnlocked, () => false);
  const [phase, setPhase] = useState<'idle' | 'sending' | 'knocking' | 'open'>('idle');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState('');
  const [needsSend, setNeedsSend] = useState(false);
  const live = useRef<HTMLParagraphElement>(null);
  const id = useId();
  const open = phase === 'open' || (stored && phase === 'idle');

  function unlock() {
    try {
      localStorage.setItem(UNLOCK_KEY, '1');
    } catch {}
    document.documentElement.setAttribute('data-promo-unlocked', '');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return setPhase('open');
    setPhase('knocking');
    window.setTimeout(() => setPhase('open'), 900);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL.test(email.trim())) return setError('Please enter a valid email address.');
    if (!consent) return setError('Please tick the box so we can email you the offer.');
    setError('');
    if (!integrations.web3formsKey) {
      // No sign-up service yet: let the visitor send the sign-up from their own email app.
      const body = `Please add me to the Knock Twice holiday offer list.\n\nEmail: ${email.trim()}\nConsent: ${consentText}`;
      window.location.assign(`mailto:${business.email}?subject=${encodeURIComponent('Holiday offer sign-up')}&body=${encodeURIComponent(body)}`);
      setNeedsSend(true);
      return unlock();
    }
    setPhase('sending');
    const ok = await sendViaWeb3Forms('Holiday offer sign-up', {
      email: email.trim(),
      consent: consentText,
      consent_given_at: new Date().toISOString(),
      source: `${holidayOffer.name} (${holidayOffer.percentOff}% off) on knocktwice.ca`,
    });
    if (!ok) {
      setPhase('idle');
      return setError(`We couldn’t save your email just now. Please try again, or email ${business.email}.`);
    }
    unlock();
  }

  return (
    <div className="kt-door-scene">
      <div className={`kt-door-frame ${phase === 'knocking' ? 'is-knocking' : ''} ${open ? 'is-open' : ''}`}>
        {/* Behind the door: the reward */}
        <div className="kt-reveal" aria-hidden={!open}>
          <p className="text-[0.8rem] font-bold uppercase tracking-[0.2em] text-brass-deep">Door’s open</p>
          <p className="mt-2 font-serif text-[4.2rem] leading-none text-ink">{holidayOffer.percentOff}%</p>
          <p className="font-serif text-[1.6rem] leading-tight text-ink">off all labour</p>
          <div className="kt-ticket mt-5">
            <span className="text-[0.7rem] uppercase tracking-[0.2em] text-muted">Your code</span>
            <span className="font-mono text-[1.5rem] font-bold tracking-[0.12em] text-ink">{holidayOffer.code}</span>
          </div>
          <p className="mt-4 text-[0.92rem] text-muted">Holiday prices now show on our pricing pages. Mention the code in your estimate request; we’ve added it for you.</p>
          {needsSend && <p className="mt-2 text-[0.88rem] font-bold text-ink">Last step: press Send in your email app so we have your sign-up.</p>}
          <Link href="/request-an-estimate" className="btn btn-primary mt-5 w-full" tabIndex={open ? 0 : -1}>
            Use it: request an estimate
          </Link>
        </div>

        {/* The door */}
        <div className="kt-door" aria-hidden={open}>
          <div className="kt-door-panels" aria-hidden="true">
            <span />
            <span />
          </div>
          <div className="kt-wreath">
            <Wreath />
          </div>
          <form onSubmit={submit} noValidate className="kt-letterbox-form">
            <label htmlFor={`${id}-email`} className="block text-center text-[0.78rem] font-bold uppercase tracking-[0.2em] text-brass-light">
              Drop your email through the letterbox
            </label>
            <div className="kt-letterbox">
              <input
                id={`${id}-email`}
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="you@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error && !EMAIL.test(email.trim()) ? true : undefined}
                aria-describedby={error ? `${id}-err` : undefined}
                tabIndex={open ? -1 : 0}
                maxLength={200}
              />
            </div>
            <label className="mt-3 flex items-start gap-2.5 text-left text-[0.8rem] leading-snug text-ivory/90">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-6 w-6 flex-none accent-[#d2b77f]" tabIndex={open ? -1 : 0} />
              <span>
                {consentText} {business.name} · {business.email}
                {business.phone ? ` · ${business.phone.display}` : ''}.{' '}
                <Link href="/legal/privacy-policy" className="underline" tabIndex={open ? -1 : 0}>
                  Privacy
                </Link>
              </span>
            </label>
            <button type="submit" className="kt-knock-btn mt-4" disabled={phase === 'sending'} tabIndex={open ? -1 : 0}>
              {phase === 'sending' ? 'Knocking…' : 'Knock knock — unlock 30%'}
            </button>
            {error && (
              <p id={`${id}-err`} className="mt-3 rounded-[2px] bg-ivory px-3 py-2 text-[0.88rem] font-bold text-alert">
                {error}
              </p>
            )}
          </form>
          <div className="kt-door-handle" aria-hidden="true" />
        </div>
      </div>
      <p ref={live} className="sr-only" role="status" aria-live="polite">
        {open ? `Unlocked: ${holidayOffer.percentOff}% off all labour until ${holidayOffer.endsLabel}. Your code is ${holidayOffer.code}.` : ''}
      </p>
    </div>
  );
}
