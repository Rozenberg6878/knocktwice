'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useState } from 'react';
import { builderSettings, formatPrice, type EquipmentKey } from '@/config/pricing';
import { holidayOffer, offerActive } from '@/config/promotions';
import {
  applyHomeSize,
  brandChoices,
  decodeBuild,
  effectiveQty,
  encodeBuild,
  estimateBuild,
  getPackage,
  homeSizes,
  isSupplied,
  itemMeta,
  ITEM_KEYS,
  modes,
  newConfig,
  packages,
  setQty,
  type BuildConfig,
  type HomeSizeId,
  type Mode,
  type PackageId,
} from '@/lib/builder';
import { equipment } from '@/config/pricing';
import { Arrow } from './ui';
import { HomeModel3D } from './HomeModel3D';
import { SHOWN } from './three/homeModel';

const GROUPS = ['Cameras', 'Doorbell', 'Accessories', 'Alarm'] as const;

/**
 * "Build your system": pick a starting package, then change anything.
 * Every number comes from src/config/pricing.ts via src/lib/builder.ts.
 * The page hides this component without JavaScript (see `.kt-builder` in
 * the page's <noscript>) and shows the package table instead.
 */
export function SystemBuilder({ readUrl = true }: { readUrl?: boolean }) {
  const [cfg, setCfg] = useState<BuildConfig>(() => newConfig(null, 'supply'));
  const [size, setSize] = useState<HomeSizeId | null>(null);
  const uid = useId();

  // Start from ?pkg=… (a package card) or a full configuration (the estimate form's "Change this system").
  useEffect(() => {
    if (!readUrl) return;
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.has('mode') ? decodeBuild(params) : null;
    const pkg = getPackage(params.get('pkg'));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromUrl) setCfg(fromUrl);
    else if (pkg) setCfg(newConfig(pkg.id, 'supply'));
  }, [readUrl]);

  const est = useMemo(() => estimateBuild(cfg), [cfg]);
  const brandsForMode = brandChoices(cfg.mode);
  const holiday = offerActive();
  const showPrices = builderSettings.showPrices;

  const update = (next: BuildConfig) => setCfg(next);
  const choosePackage = (id: PackageId) => {
    setSize(null);
    update({ ...newConfig(id, cfg.mode), supply: cfg.supply, brand: cfg.brand });
  };
  const chooseMode = (mode: Mode) => {
    const choices = brandChoices(mode);
    update({ ...cfg, mode, brand: choices.includes(cfg.brand) ? cfg.brand : '' });
  };
  const chooseSize = (id: HomeSizeId) => {
    setSize(id);
    update(applyHomeSize(cfg, id));
  };

  const quoteHref = `/request-an-estimate?${encodeBuild(cfg)}`;
  const alarmOn = cfg.qty.alarmKit > 0;

  return (
    <div className="kt-builder grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <div className="space-y-10">
        {/* Starting point ------------------------------------------------ */}
        <fieldset>
          <legend className="field-label">Start from a package</legend>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {packages.map((p) => (
              <button
                key={p.id}
                type="button"
                className="choice min-h-[44px] justify-center text-center aria-pressed:border-ink aria-pressed:bg-paper aria-pressed:font-bold"
                aria-pressed={cfg.packageId === p.id}
                onClick={() => choosePackage(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
          {getPackage(cfg.packageId)?.note && <p className="mt-3 font-bold text-brass-deep">{getPackage(cfg.packageId)!.note}</p>}
        </fieldset>

        {/* Who supplies the equipment ------------------------------------- */}
        <fieldset>
          <legend className="field-label">Your equipment</legend>
          <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
            {modes.map((m) => (
              <label key={m.value} className="choice min-h-[44px]">
                <input type="radio" name={`${uid}-mode`} value={m.value} checked={cfg.mode === m.value} onChange={() => chooseMode(m.value)} />
                <span>{m.label}</span>
              </label>
            ))}
          </div>
          {cfg.mode === 'mix' && <p className="field-hint mt-3">Use the switch on each line to tell us which items you already have.</p>}
        </fieldset>

        {/* Home size ---------------------------------------------------------- */}
        <fieldset>
          <legend className="field-label">Home size (optional)</legend>
          <span className="field-hint">Suggests camera numbers to start from. You can change everything afterwards.</span>
          <div className="mt-2 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
            {homeSizes.map((h) => (
              <button
                key={h.id}
                type="button"
                className="choice min-h-[44px] justify-center text-center aria-pressed:border-ink aria-pressed:bg-paper aria-pressed:font-bold"
                aria-pressed={size === h.id}
                onClick={() => chooseSize(h.id)}
              >
                {h.label}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Items ------------------------------------------------------------ */}
        {GROUPS.map((group) => (
          <section key={group} aria-labelledby={`${uid}-${group}`}>
            <h3 id={`${uid}-${group}`} className="font-sans text-[1rem] font-bold uppercase tracking-[0.14em] text-muted">
              {group}
            </h3>
            <ul className="mt-2 border-t border-line">
              {ITEM_KEYS.filter((k) => itemMeta[k].group === group).map((k) => {
                if (group === 'Alarm' && k !== 'alarmKit' && !alarmOn) return null;
                return (
                  <ItemRow
                    key={k}
                    k={k}
                    cfg={cfg}
                    uid={uid}
                    onQty={(n) => update(setQty(cfg, k, n))}
                    onSupply={(v) => update({ ...cfg, supply: { ...cfg.supply, [k]: v } })}
                  />
                );
              })}
            </ul>
            {group === 'Alarm' && !alarmOn && <p className="mt-2 text-[0.92rem] text-muted">Turn on the starter kit to add extra sensors and keypads.</p>}
          </section>
        ))}

        {brandsForMode.length > 0 && (
          <div className="sm:max-w-sm">
            <label htmlFor={`${uid}-brand`} className="field-label">
              Preferred brand (optional)
            </label>
            <span className="field-hint">
              {cfg.mode === 'supply' ? 'Brands we supply.' : 'Any brand we install.'} Not sure? Leave it and we’ll recommend one.
            </span>
            <select id={`${uid}-brand`} className="input min-h-[44px]" value={cfg.brand} onChange={(e) => update({ ...cfg, brand: e.target.value })}>
              <option value="">No preference</option>
              {brandsForMode.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* 3D preview + summary. On phones the preview moves to the top and stays in view while you scroll the list. */}
      <div className="contents lg:block lg:self-stretch">
      <div className="contents lg:sticky lg:top-24 lg:block lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <BuildPreview cfg={cfg} />
      <aside aria-labelledby={`${uid}-summary`} className="border-t-4 border-ink bg-paper p-6">
        <p className="text-[0.8rem] font-bold uppercase tracking-[0.16em] text-brass-deep">{showPrices ? 'Estimate' : 'Summary'}</p>
        <h3 id={`${uid}-summary`} className="mt-1 text-[1.6rem]">
          Your system
        </h3>

        {est.empty ? (
          <p className="mt-4 text-muted">{showPrices ? 'Add a camera, doorbell or alarm to see an estimate.' : 'Add a camera, doorbell or alarm to get started.'}</p>
        ) : (
          <>
            <ul className="mt-4 space-y-1 text-[0.98rem]">
              {est.lines.map((l) => (
                <li key={l.key} className="flex justify-between gap-3">
                  <span>
                    {l.quantity} × {l.label}
                  </span>
                  <span className="whitespace-nowrap text-muted">{l.supplied ? 'we supply' : 'you have it'}</span>
                </li>
              ))}
            </ul>
            {showPrices && !est.customQuote && (
              <table className="data-table mt-5 text-[0.95rem]">
                <caption className="sr-only">Estimate breakdown, before HST</caption>
                <tbody>
                  {est.labourItems.map((i) => (
                    <tr key={i.label}>
                      <th scope="row" className="font-normal">
                        {i.quantity > 1 ? `${i.quantity} × ` : ''}
                        {i.label}
                      </th>
                      <td className="text-right">{formatPrice(i.total)}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Labour subtotal</th>
                    <td className="text-right font-bold">{formatPrice(est.labourTotal)}</td>
                  </tr>
                  {est.equipmentItems.map((i) => (
                    <tr key={`eq-${i.label}`}>
                      <th scope="row" className="font-normal">
                        {i.quantity > 1 ? `${i.quantity} × ` : ''}
                        {i.label}
                      </th>
                      <td className="text-right">{formatPrice(i.total)}</td>
                    </tr>
                  ))}
                  <tr>
                    <th scope="row">Equipment subtotal</th>
                    <td className="text-right font-bold">{formatPrice(est.equipmentTotal)}</td>
                  </tr>
                  {est.discount > 0 && (
                    <tr>
                      <th scope="row">Package discount</th>
                      <td className="text-right">−{formatPrice(est.discount)}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </>
        )}

        <div aria-live="polite" aria-atomic="true" className="mt-5 border-t border-line pt-4">
          {!showPrices ? (
            est.empty ? null : (
              <p>
                <span className="font-bold">
                  {est.lines.reduce((n, l) => n + l.quantity, 0)} item{est.lines.reduce((n, l) => n + l.quantity, 0) === 1 ? '' : 's'} selected.
                </span>{' '}
                <span className="text-muted">Send it to us and we’ll go over the price with you.</span>
              </p>
            )
          ) : est.customQuote ? (
            <p className="font-serif text-[1.4rem] leading-tight">Large system: we’ll give you a custom quote.</p>
          ) : est.empty ? null : (
            <p>
              <span className="block text-[0.9rem] text-muted">Estimated total</span>
              <span className="font-serif text-[2.2rem] leading-none">{formatPrice(est.total)}</span>{' '}
              <span className="text-muted">plus HST</span>
            </p>
          )}
        </div>

        {showPrices && !est.customQuote && est.pending.length > 0 && (
          <div className="mt-4 text-[0.92rem]">
            <p className="font-bold">Not in this total yet</p>
            <p className="text-muted">Quoted after we confirm the model and details:</p>
            <ul className="mt-1 list-disc pl-5 text-muted">
              {est.pending.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        )}

        {showPrices && holiday && !est.empty && !est.customQuote && (
          <p className="mt-4 border-l-4 border-ok bg-ivory px-3 py-2 text-[0.92rem]">
            {holidayOffer.name}: {holidayOffer.percentOff}% off labour with code {holidayOffer.code}, until {holidayOffer.endsLabel}. Applied in your written quote.
          </p>
        )}

        {showPrices ? (
        <p className="mt-4 text-[0.9rem] text-muted">
          This is an estimate, not a quote. We confirm the final price in writing after we see your home (photos or a short visit). Prices assume{' '}
          <Link href="/pricing#assumptions" className="link">
            ordinary access and surfaces
          </Link>
          .
        </p>
        ) : (
          <p className="mt-4 text-[0.9rem] text-muted">
            We’ll contact you to talk through this system and give you a written price. Nothing is booked until you accept it.
          </p>
        )}

        <Link href={quoteHref} className="btn btn-primary mt-6 w-full justify-center" aria-disabled={est.empty || undefined}
          onClick={(e) => {
            if (est.empty) e.preventDefault();
          }}
        >
          {showPrices ? 'Get this quote' : 'Request this system'} <Arrow />
        </Link>
        <p className="mt-2 text-[0.85rem] text-muted">Next, add your name and phone number. No commitment.</p>
      </aside>
      </div>
      </div>
    </div>
  );
}

/** Live 3D preview of the system being built. */
function BuildPreview({ cfg }: { cfg: BuildConfig }) {
  const q = cfg.qty;
  const over = (
    [
      ['outdoorCamera', SHOWN.outdoorCamera, 'outdoor cameras'],
      ['indoorCamera', SHOWN.indoorCamera, 'indoor cameras'],
      ['floodlightCamera', SHOWN.floodlightCamera, 'floodlight cameras'],
      ['doorbell', SHOWN.doorbell, 'doorbells'],
    ] as const
  )
    .filter(([k, max]) => q[k] > max)
    .map(([k, max, noun]) => `${max} of ${q[k]} ${noun}`);
  const total = ITEM_KEYS.reduce((n, k) => n + q[k], 0);
  return (
    <div className="on-dark sticky top-[4.75rem] z-30 -mx-5 order-first bg-ink text-ivory sm:mx-0 lg:static lg:mb-4">
      <HomeModel3D
        qty={q}
        interactive
        className="h-[13.5rem] w-full sm:h-[17rem] lg:h-auto lg:aspect-[16/11]"
        label="3D preview of a house showing the cameras, doorbells and alarm you have chosen"
      />
      <p className="flex flex-wrap justify-between gap-x-4 border-t border-line-dark px-4 py-2 text-[0.85rem] text-muted-dark">
        <span>{total === 0 ? 'Add equipment to see it on the house.' : over.length ? `Showing ${over.join(', ')}.` : 'Preview of your system'}</span>
        <span className="hidden lg:inline">Drag to turn it</span>
      </p>
    </div>
  );
}

function ItemRow({
  k,
  cfg,
  uid,
  onQty,
  onSupply,
}: {
  k: EquipmentKey;
  cfg: BuildConfig;
  uid: string;
  onQty: (n: number) => void;
  onSupply: (supply: boolean) => void;
}) {
  const meta = itemMeta[k];
  const label = equipment[k].label;
  const qty = cfg.qty[k];
  const id = `${uid}-${k}`;
  const showSwitch = cfg.mode === 'mix' && effectiveQty(cfg, k) > 0;

  return (
    <li className="grid gap-3 border-b border-line py-4 sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <label htmlFor={id} className="block font-bold">
          {label}
        </label>
        {meta.hint && <p className="text-[0.92rem] text-muted">{meta.hint}</p>}
        {showSwitch && (
          <div role="radiogroup" aria-label={`${label}: who supplies it?`} className="mt-2 flex w-fit border border-ink">
            {[
              { v: false, t: 'I have this' },
              { v: true, t: 'Supply it' },
            ].map((o) => (
              <button
                key={o.t}
                type="button"
                role="radio"
                aria-checked={isSupplied(cfg, k) === o.v}
                onClick={() => onSupply(o.v)}
                className="min-h-[44px] px-3 text-[0.92rem] aria-checked:bg-ink aria-checked:text-ivory"
              >
                {o.t}
              </button>
            ))}
          </div>
        )}
      </div>

      {meta.toggle ? (
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={qty > 0}
          onClick={() => onQty(qty > 0 ? 0 : 1)}
          className="choice min-h-[44px] min-w-[7rem] justify-center aria-checked:border-ink aria-checked:bg-ink aria-checked:text-ivory"
        >
          {qty > 0 ? 'Included' : 'Add'}
        </button>
      ) : (
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="stepper-btn"
            aria-label={`Remove one ${meta.one}`}
            aria-controls={id}
            disabled={qty <= 0}
            onClick={() => onQty(qty - 1)}
          >
            <span aria-hidden="true">−</span>
          </button>
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={0}
            max={meta.max}
            step={1}
            value={qty}
            onChange={(e) => onQty(Number(e.target.value))}
            onFocus={(e) => e.target.select()}
            className="input h-[44px] w-[4.25rem] text-center"
          />
          <button
            type="button"
            className="stepper-btn"
            aria-label={`Add one ${meta.one}`}
            aria-controls={id}
            disabled={qty >= meta.max}
            onClick={() => onQty(qty + 1)}
          >
            <span aria-hidden="true">+</span>
          </button>
        </div>
      )}
    </li>
  );
}
