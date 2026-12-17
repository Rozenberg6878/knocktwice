'use client';

import Link from 'next/link';
import { integrations } from '@/config/integrations';
import { holidayOffer, offerActive } from '@/config/promotions';
import { isPhone, quoteSummary } from '@/lib/contact';
import { decodeBuild, encodeBuild, estimateBuild, getPackage, type BuildConfig } from '@/lib/builder';
import { options as formOptions } from '@/lib/estimateOptions';
import { builderSettings, formatPrice } from '@/config/pricing';
import { sendViaWeb3Forms } from '@/lib/web3forms';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Arrow } from './ui';

type Opt = { value: string; label: string };
export type FormOptions = {
  areas: Opt[];
};

type Values = {
  name: string;
  phone: string;
  sensors: string;
  doors: string;
  windows: string;
  cameras: string;
  cameraCount: string;
  alarmSystem: string;
  equipment: string;
  area: string;
  build: string;
};

const initial: Values = { name: '', phone: '', sensors: '', doors: '', windows: '', cameras: '', cameraCount: '', alarmSystem: '', equipment: '', area: '', build: '' };
const EQUIPMENT: Opt[] = formOptions.ownsEquipment.map((o) => ({ value: o.value, label: o.label }));
const MODE_TO_EQUIPMENT = { own: 'yes', supply: 'no', mix: 'some' } as const;
const EQUIPMENT_TO_MODE: Record<string, 'own' | 'supply' | 'mix'> = { yes: 'own', no: 'supply', some: 'mix' };
const YES_NO: Opt[] = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
];

/** True when the site is built as static pages (GitHub Pages): no server to send email. */
const STATIC_SITE = process.env.NEXT_PUBLIC_STATIC_SITE === '1';

/** The holiday offer is still running: pre-fill its code for every visitor. */
const holidayCode = () => (offerActive() ? holidayOffer.code : '');

type Status =
  | { kind: 'editing' }
  | { kind: 'sending' }
  | { kind: 'sent' }
  | { kind: 'emailed' }
  | { kind: 'failed'; reason: 'delivery_unavailable' | 'delivery_failed' | 'network' | 'rate_limited' | 'other' };

export function EstimateForm({
  opts,
  email,
  confirmation,
  responseStatement,
  hoursNote,
}: {
  opts: FormOptions;
  email: string;
  confirmation: string;
  responseStatement: string | null;
  hoursNote: ReactNode;
}) {
  const [enhanced, setEnhanced] = useState(false);
  const [v, setV] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'editing' });
  const startedAt = useRef(0);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const errorSummary = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    const params = new URLSearchParams(window.location.search);
    const area = params.get('area');
    // A configuration from the "Build your system" page: item counts only.
    const cfg = params.has('mode') ? decodeBuild(params) : null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setEnhanced(true);
    setV((cur) => ({
      ...cur,
      area: area && opts.areas.some((a) => a.value === area) ? area : cur.area,
      ...(cfg ? prefillFromBuild(cfg) : {}),
    }));
  }, [opts.areas]);

  useEffect(() => {
    if (status.kind === 'sent' || status.kind === 'failed') resultHeading.current?.focus();
  }, [status.kind]);

  const set = <K extends keyof Values>(k: K, val: Values[K]) => {
    setV((cur) => {
      const next = { ...cur, [k]: val };
      // Keep a configured system consistent with the "already have the equipment?" answer.
      if (k === 'equipment' && cur.build) {
        const cfg = decodeBuild(cur.build);
        const mode = EQUIPMENT_TO_MODE[val as string];
        if (cfg && mode && cfg.mode !== mode) next.build = encodeBuild({ ...cfg, mode });
      }
      return next;
    });
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }));
  };

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 2) e.name = 'Please enter your name.';
    if (!isPhone(v.phone)) e.phone = 'Please enter a 10-digit phone number.';
    if (!v.sensors) e.sensors = 'Please answer yes or no.';
    if (v.sensors === 'yes') {
      if (!/^\d{1,3}$/.test(v.doors.trim())) e.doors = 'How many doors? Enter 0 if none.';
      if (!/^\d{1,3}$/.test(v.windows.trim())) e.windows = 'How many windows? Enter 0 if none.';
      if (!e.doors && !e.windows && Number(v.doors) + Number(v.windows) < 1) e.doors = 'Please enter at least one door or window.';
    }
    if (!v.cameras) e.cameras = 'Please answer yes or no.';
    if (v.cameras === 'yes' && !(/^\d{1,3}$/.test(v.cameraCount.trim()) && Number(v.cameraCount) >= 1)) e.cameraCount = 'How many cameras?';
    if (!v.alarmSystem) e.alarmSystem = 'Please answer yes or no.';
    if (!v.equipment) e.equipment = 'Please tell us if you already have the equipment.';
    return e;
  }

  async function submit(ev: React.FormEvent) {
    if (!enhanced) return; // let the browser post the form normally
    ev.preventDefault();
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      requestAnimationFrame(() => errorSummary.current?.focus());
      return;
    }
    setErrors({});
    if (STATIC_SITE && integrations.web3formsKey) {
      setStatus({ kind: 'sending' });
      const ok = await sendViaWeb3Forms(`Estimate request from ${v.name.trim()}, ${v.phone.trim()}`, {
        name: v.name,
        phone: v.phone,
        message: summaryText(),
        botcheck: (document.getElementById('kt-website') as HTMLInputElement | null)?.value ?? '',
      });
      return setStatus(ok ? { kind: 'sent' } : { kind: 'failed', reason: 'delivery_failed' });
    }
    if (STATIC_SITE) {
      // Static hosting has no server to send from: hand the answers to the
      // visitor's own email app. We never claim it was received.
      window.location.assign(`mailto:${email}?subject=${encodeURIComponent('Estimate request')}&body=${encodeURIComponent(summaryText())}`);
      return setStatus({ kind: 'emailed' });
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch('/api/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...v,
          website: (document.getElementById('kt-website') as HTMLInputElement | null)?.value ?? '',
          startedAt: startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; fields?: Record<string, string> };
      if (res.ok && data.ok) return setStatus({ kind: 'sent' });
      if (data.error === 'invalid' && data.fields) {
        setStatus({ kind: 'editing' });
        setErrors(data.fields);
        requestAnimationFrame(() => errorSummary.current?.focus());
        return;
      }
      const reason =
        data.error === 'delivery_unavailable' || data.error === 'delivery_failed' || data.error === 'rate_limited' ? data.error : 'other';
      setStatus({ kind: 'failed', reason });
    } catch {
      setStatus({ kind: 'failed', reason: 'network' });
    }
  }

  const label = (list: Opt[], val: string) => list.find((o) => o.value === val)?.label ?? '—';
  const summaryText = () =>
    [
      quoteSummary(v, v.area ? label(opts.areas, v.area) : undefined),
      ...(holidayCode() ? [`Holiday code: ${holidayCode()} (${holidayOffer.percentOff}% off labour)`] : []),
    ].join('\n');

  // ------------------------------------------------------------------ results
  if (status.kind === 'sent') {
    return (
      <div className="border-t-4 border-ok bg-paper p-8 sm:p-10" role="status">
        <h2 ref={resultHeading} tabIndex={-1} className="text-[2rem] outline-none">
          Thank you — request received.
        </h2>
        <p className="mt-4 max-w-xl text-[1.1rem]">{confirmation}</p>
        {responseStatement && <p className="mt-3 max-w-xl text-muted">{responseStatement}</p>}
        <p className="mt-6 text-muted">
          While you wait, you might find{' '}
          <Link href="/resources/preparing-for-installation" className="link">
            how to prepare for an installation
          </Link>{' '}
          useful.
        </p>
      </div>
    );
  }

  if (status.kind === 'emailed') {
    return (
      <div className="border-t-4 border-brass bg-paper p-8 sm:p-10" role="status">
        <h2 ref={resultHeading} tabIndex={-1} className="text-[2rem] outline-none">
          One more step: press Send in your email
        </h2>
        <p className="mt-4 max-w-xl text-[1.08rem]">
          Your email app should have opened with your answers filled in. Your request reaches us only once you press <strong>Send</strong> there.
        </p>
        <p className="mt-3 max-w-xl text-muted">If nothing opened, copy your answers below and email them to us.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href={`mailto:${email}?subject=${encodeURIComponent('Estimate request')}&body=${encodeURIComponent(summaryText())}`}>
            Open email again
          </a>
          <button type="button" className="btn btn-secondary" onClick={() => setStatus({ kind: 'editing' })}>
            Go back and edit
          </button>
        </div>
        <label htmlFor="kt-summary" className="field-label mt-8">
          Your answers
        </label>
        <textarea id="kt-summary" readOnly className="input font-mono text-[0.9rem]" rows={12} value={summaryText()} />
      </div>
    );
  }

  if (status.kind === 'failed') {
    const unavailable = status.reason === 'delivery_unavailable';
    return (
      <div className="border-t-4 border-alert bg-paper p-8 sm:p-10" role="alert">
        <h2 ref={resultHeading} tabIndex={-1} className="text-[2rem] outline-none">
          {status.reason === 'rate_limited' ? 'Please wait a few minutes' : 'Your request was not sent'}
        </h2>
        <p className="mt-4 max-w-xl text-[1.08rem]">
          {status.reason === 'rate_limited'
            ? 'We received several requests from your connection in a short time. Please try again later, or email us directly.'
            : unavailable
              ? 'Online requests aren’t available right now, so nothing was sent. Please email us instead — your answers are below to copy and paste.'
              : 'Something went wrong while sending, so we can’t confirm we received it. Please try again, or email us — your answers are below to copy and paste.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a className="btn btn-primary" href={`mailto:${email}?subject=${encodeURIComponent('Estimate request')}`}>
            Email {email}
          </a>
          {!unavailable && status.reason !== 'rate_limited' && (
            <button type="button" className="btn btn-secondary" onClick={() => setStatus({ kind: 'editing' })}>
              Go back and try again
            </button>
          )}
        </div>
        <label htmlFor="kt-summary" className="field-label mt-8">
          Your answers
        </label>
        <textarea id="kt-summary" readOnly className="input font-mono text-[0.9rem]" rows={12} value={summaryText()} />
      </div>
    );
  }

  // --------------------------------------------------------------------- form
  const errList = Object.entries(errors).filter(([, m]) => m);

  return (
    <form
      action={STATIC_SITE ? `mailto:${email}?subject=${encodeURIComponent('Estimate request')}` : '/api/estimate'}
      method="post"
      encType={STATIC_SITE ? 'text/plain' : undefined}
      noValidate={enhanced} onSubmit={submit} aria-describedby="kt-form-note">
      {enhanced && errList.length > 0 && (
        <div ref={errorSummary} tabIndex={-1} role="alert" className="mb-8 border-l-4 border-alert bg-[#fbeeea] p-5 outline-none">
          <p className="font-bold">Please check {errList.length === 1 ? 'this answer' : `these ${errList.length} answers`}:</p>
          <ul className="mt-2 list-disc pl-5">
            {errList.map(([k, m]) => (
              <li key={k}>
                <a className="link" href={`#field-${k}`}>
                  {m}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="kt-website">Leave this field empty</label>
        <input id="kt-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {v.area && <input type="hidden" name="area" value={v.area} />}
      {v.build && <input type="hidden" name="build" value={v.build} />}
      {v.build && <BuildSummary build={v.build} onRemove={() => set('build', '')} />}

      <div className="space-y-8">
        <div className="grid gap-6 sm:grid-cols-2">
          <Field id="name" label="Your name" error={errors.name}>
            <input id="field-name" name="name" className="input" autoComplete="name" required maxLength={100} value={v.name}
              aria-invalid={!!errors.name || undefined} aria-describedby={errors.name ? 'name-error' : undefined} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field id="phone" label="Phone number" error={errors.phone}>
            <input id="field-phone" name="phone" type="tel" className="input" autoComplete="tel" inputMode="tel" required maxLength={30} value={v.phone}
              aria-invalid={!!errors.phone || undefined} aria-describedby={errors.phone ? 'phone-error' : undefined} onChange={(e) => set('phone', e.target.value)} />
          </Field>
        </div>

        <div>
          <ChoiceGroup name="sensors" legend="Do you want door and window sensors?" options={YES_NO} value={v.sensors} error={errors.sensors} onChange={(val) => set('sensors', val)} inline />
          {(!enhanced || v.sensors === 'yes') && (
            <div className="mt-4 grid grid-cols-2 gap-4 sm:max-w-sm">
              <NumberField id="doors" label="How many doors?" value={v.doors} error={errors.doors} onChange={(val) => set('doors', val)} />
              <NumberField id="windows" label="How many windows?" value={v.windows} error={errors.windows} onChange={(val) => set('windows', val)} />
            </div>
          )}
        </div>

        <div>
          <ChoiceGroup name="cameras" legend="Do you want security cameras?" options={YES_NO} value={v.cameras} error={errors.cameras} onChange={(val) => set('cameras', val)} inline />
          {(!enhanced || v.cameras === 'yes') && (
            <div className="mt-4 sm:max-w-[12rem]">
              <NumberField id="cameraCount" label="How many cameras?" value={v.cameraCount} error={errors.cameraCount} onChange={(val) => set('cameraCount', val)} />
            </div>
          )}
        </div>

        <ChoiceGroup name="alarmSystem" legend="Do you want an in-house security system to lock the house and turn on the alarm?" options={YES_NO}
          value={v.alarmSystem} error={errors.alarmSystem} onChange={(val) => set('alarmSystem', val)} inline />

        <ChoiceGroup name="equipment" legend="Do you already have the equipment?" hint="We install equipment you already own, or we can supply it."
          options={EQUIPMENT} value={v.equipment} error={errors.equipment} onChange={(val) => set('equipment', val)} columns />
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={status.kind === 'sending'} aria-disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? 'Sending…' : STATIC_SITE && !integrations.web3formsKey ? 'Continue to email' : 'Send estimate request'} <Arrow />
        </button>
      </div>

      <p id="kt-form-note" className="mt-6 text-[0.92rem] text-muted">
        We use your answers only to reply to you. See our{' '}
        <Link href="/legal/privacy-policy" className="link">privacy policy</Link>. {hoursNote}
      </p>
    </form>
  );
}

/** Fills the form's answers from a configuration made on the "Build your system" page. */
function prefillFromBuild(cfg: BuildConfig): Partial<Values> {
  const cams = cfg.qty.outdoorCamera + cfg.qty.indoorCamera + cfg.qty.floodlightCamera;
  return {
    build: encodeBuild(cfg),
    equipment: MODE_TO_EQUIPMENT[cfg.mode],
    ...(cams > 0 ? { cameras: 'yes', cameraCount: String(cams) } : {}),
    ...(cfg.qty.alarmKit > 0 ? { alarmSystem: 'yes' } : {}),
  };
}

function BuildSummary({ build, onRemove }: { build: string; onRemove: () => void }) {
  const cfg = decodeBuild(build);
  if (!cfg) return null;
  const est = estimateBuild(cfg);
  const pkg = getPackage(cfg.packageId);
  return (
    <section aria-labelledby="kt-build-title" className="mb-10 border-l-4 border-brass bg-paper p-5 sm:p-6">
      <h2 id="kt-build-title" className="font-sans text-[1.1rem] font-bold tracking-normal">
        Your system{pkg ? `: ${pkg.name}` : ''}
      </h2>
      <ul className="mt-3 space-y-1 text-[0.98rem]">
        {est.lines.map((l) => (
          <li key={l.key}>
            {l.quantity} × {l.label} <span className="text-muted">({l.supplied ? 'we supply' : 'you have it'})</span>
          </li>
        ))}
        {cfg.brand && <li>Preferred brand: {cfg.brand}</li>}
      </ul>
      <p className="mt-3 font-bold">
        {!builderSettings.showPrices
          ? 'We’ll go over the price with you.'
          : est.customQuote
          ? 'Large system: we’ll give you a custom quote.'
          : est.empty
            ? 'No items selected.'
            : `Estimate: ${formatPrice(est.total)} plus HST${est.pending.length ? ', plus items we price once we confirm the model' : ''}`}
      </p>
      <p className="mt-1 text-[0.92rem] text-muted">
        {builderSettings.showPrices ? 'This is an estimate. ' : ''}We confirm the final price in a written quote after we see your home.
      </p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        <Link className="link inline-flex min-h-[44px] items-center" href={`/build-your-system?${build}`}>
          Change this system
        </Link>
        <button type="button" className="link inline-flex min-h-[44px] items-center" onClick={onRemove}>
          Remove it from this request
        </button>
      </div>
    </section>
  );
}

function NumberField({ id, label, value, error, onChange }: { id: string; label: string; value: string; error?: string; onChange: (v: string) => void }) {
  return (
    <Field id={id} label={label} error={error}>
      <input id={`field-${id}`} name={id} type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} className="input" value={value}
        aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : undefined}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))} />
    </Field>
  );
}

function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={`field-${id}`} className="field-label">
        {label}
      </label>
      {hint && (
        <span id={`${id}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceGroup({
  name,
  legend,
  hint,
  options,
  value,
  error,
  onChange,
  type = 'radio',
  columns = false,
  inline = false,
}: {
  name: string;
  legend: string;
  hint?: string;
  options: Opt[];
  value: string | string[];
  error?: string;
  onChange: (val: string, checked: boolean) => void;
  type?: 'radio' | 'checkbox';
  columns?: boolean;
  inline?: boolean;
}) {
  const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset id={`field-${name}`} tabIndex={-1} aria-describedby={describedBy} aria-invalid={!!error || undefined} className="outline-none">
      <legend className="field-label">{legend}</legend>
      {hint && (
        <span id={`${name}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      <div className={`mt-2 grid gap-2.5 ${inline ? 'grid-cols-2 sm:max-w-sm' : columns ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {options.map((o) => {
          const checked = Array.isArray(value) ? value.includes(o.value) : value === o.value;
          return (
            <label key={o.value} className="choice">
              <input type={type} name={name} value={o.value} checked={checked} onChange={(e) => onChange(o.value, e.target.checked)} />
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={`${name}-error`} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
