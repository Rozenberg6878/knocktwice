import Link from 'next/link';
import { business } from '@/config/business';
import { formatPrice, includedInStandardInstall, pricing, pricingAssumptions } from '@/config/pricing';
import { optionalServices } from '@/config/services';
import { holidayOffer, holidayPrice, offerActive } from '@/config/promotions';
import { ButtonLink, CheckList, Eyebrow, KnockMark } from './ui';
import { stepIllustrations } from './SpotIllustrations';

export const processSteps = [
  { title: 'Tell us what you need', body: 'Use the estimate form or email us. Describe your home, what you want to protect and any equipment you already own. No account, no obligation.' },
  { title: 'We review the property and options', body: 'We talk it through, ask for photos if useful, and explain the options — including when something isn’t worth doing.' },
  { title: 'You get a written quote', body: 'Labour, any equipment, assumptions, exclusions and any travel charge, written down before you agree to anything.' },
  { title: 'Installation and walkthrough', body: 'We install, test every device and walk you through using it until you’re comfortable. You set your own codes and passwords.' },
];

export function ProcessSteps({ dark = false }: { dark?: boolean }) {
  return (
    <ol className="grid gap-px overflow-hidden border border-line bg-line sm:grid-cols-2 lg:grid-cols-4 [.on-dark_&]:border-line-dark [.on-dark_&]:bg-line-dark">
      {processSteps.map((s, i) => {
        const Spot = stepIllustrations[i];
        return (
        <li key={s.title} className={`flex flex-col p-7 ${dark ? 'bg-ink' : 'bg-ivory'}`}>
          <div className="flex items-end justify-between gap-4">
            <span className="font-serif text-[3rem] leading-none text-brass-deep [.on-dark_&]:text-brass-light" aria-hidden="true">
              0{i + 1}
            </span>
            {Spot && <Spot className="h-14 w-auto flex-none text-ink [.on-dark_&]:text-ivory" />}
          </div>
          <h3 className="mt-6 font-sans text-[1.15rem] font-bold tracking-normal">
            <span className="sr-only">Step {i + 1}: </span>
            {s.title}
          </h3>
          <p className="mt-3 text-[0.98rem] text-muted [.on-dark_&]:text-muted-dark">{s.body}</p>
        </li>
        );
      })}
    </ol>
  );
}

export const distinctions = [
  {
    term: 'Security cameras',
    what: 'Let you see and record what happens around your home, live or later, from your phone.',
    not: 'They don’t usually sound a siren or detect a door opening inside.',
  },
  {
    term: 'Intrusion alarms',
    what: 'Detect a door or window opening, or movement inside, while armed — then sound a siren and alert you.',
    not: 'An alarm on its own doesn’t record video.',
  },
  {
    term: 'Recording subscriptions',
    what: 'Optional paid plans from the camera maker that save video in the cloud and unlock some features.',
    not: 'They are not monitoring: nobody watches your cameras for you.',
  },
  {
    term: 'Professional monitoring',
    what: 'A paid service where a monitoring centre receives alarm signals and follows a response procedure.',
    not: optionalServices.professionalMonitoring.enabled
      ? 'It’s a separate contract with its own terms.'
      : 'We don’t offer monitoring. The systems we install are self-monitored: alerts go to you.',
  },
];

export function Distinctions() {
  return (
    <dl className="grid gap-x-10 gap-y-0 md:grid-cols-2">
      {distinctions.map((d) => (
        <div key={d.term} className="border-t-2 border-ink py-7 [.on-dark_&]:border-ivory">
          <dt className="font-serif text-[1.65rem] leading-tight">{d.term}</dt>
          <dd className="mt-3">{d.what}</dd>
          <dd className="mt-2 flex gap-2.5 text-[0.95rem] text-muted [.on-dark_&]:text-muted-dark">
            <KnockMark className="mt-[0.4rem] h-[0.95rem] w-auto flex-none text-brass" />
            {d.not}
          </dd>
        </div>
      ))}
    </dl>
  );
}

type PriceRow = { label: string; price: number; suffix?: string };

export function priceRows(keys: ('cameras' | 'doorbell' | 'alarm' | 'troubleshooting')[]): { group: string; rows: PriceRow[]; note?: string }[] {
  const p = pricing;
  const inc = p.alarm.starterIncludes;
  const all = {
    cameras: { group: 'Battery & wireless cameras', rows: [{ label: 'First camera', price: p.cameras.first }, { label: 'Each additional camera, same visit', price: p.cameras.additional }] },
    doorbell: { group: 'Battery video doorbells', rows: [{ label: 'Standalone doorbell installation', price: p.doorbell.standalone }, { label: 'Doorbell added to another installation', price: p.doorbell.addOn }] },
    alarm: {
      group: 'Wireless alarms',
      rows: [
        { label: 'Starter installation', price: p.alarm.starter },
        { label: 'Extra door/window contact sensor', price: p.alarm.extraContactSensor },
        { label: 'Extra motion sensor', price: p.alarm.extraMotionSensor },
        { label: 'Additional keypad', price: p.alarm.extraKeypad },
      ],
      note: `Starter includes ${inc.panels} compatible panel or base station, ${inc.keypads} keypad, ${inc.contactSensors} door/window contact sensors and ${inc.motionSensors} motion sensor.`,
    },
    troubleshooting: {
      group: 'Troubleshooting & support',
      rows: [
        { label: 'Visit including the first hour', price: p.troubleshooting.firstHour },
        { label: 'Additional approved time', price: p.troubleshooting.additionalHourly, suffix: '/hour' },
      ],
    },
  };
  return keys.map((k) => all[k]);
}

/** Renders prices only when the owner has published them; otherwise an honest notice. */
export function PriceTable({ keys, compact = false }: { keys: ('cameras' | 'doorbell' | 'alarm' | 'troubleshooting')[]; compact?: boolean }) {
  if (!pricing.published) {
    return (
      <div className="border-l-2 border-brass bg-paper p-6">
        <p className="font-bold">Published prices are coming soon.</p>
        <p className="mt-2 text-muted">
          Our labour prices are being finalised. Until then, every estimate request receives a written, itemised quote — labour listed separately from equipment, with assumptions, exclusions and any travel charge stated up front.
        </p>
      </div>
    );
  }
  const promo = offerActive();
  return (
    <div className={`grid gap-8 ${compact ? '' : 'md:grid-cols-2'}`}>
      {promo && (
        <>
          <p className="promo-only border-l-4 border-ok bg-paper px-4 py-3 text-[0.98rem] md:col-span-2">
            <strong>{holidayOffer.name}:</strong> {holidayOffer.percentOff}% off labour with code {holidayOffer.code}, until {holidayOffer.endsLabel}. Holiday price shown in gold.
          </p>
        </>
      )}
      {priceRows(keys).map((g) => (
        <div key={g.group}>
          <h3 className="font-sans text-[1rem] font-bold uppercase tracking-[0.14em] text-muted">{g.group}</h3>
          <table className="data-table mt-2">
            <caption className="sr-only">{g.group} labour prices, excluding equipment and tax</caption>
            <tbody>
              {g.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row" className="font-normal">
                    {r.label}
                  </th>
                  <td className="whitespace-nowrap text-right font-serif text-[1.35rem]">
                    {promo ? (
                      <>
                        <span className="promo-regular">
                          <span className="sr-only">Regular price </span>
                          {formatPrice(r.price)}
                        </span>{' '}
                        <span className="promo-only text-brass-deep">
                          <span className="sr-only">, holiday price </span>
                          {formatPrice(holidayPrice(r.price))}
                        </span>
                      </>
                    ) : (
                      formatPrice(r.price)
                    )}
                    {r.suffix && <span className="font-sans text-[0.9rem] text-muted">{r.suffix}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {g.note && <p className="mt-3 text-[0.95rem] text-muted">{g.note}</p>}
        </div>
      ))}
      <p className="text-[0.95rem] text-muted md:col-span-2">
        Labour prices, the same whether you supply the equipment or we do. Equipment we supply is added as its own line in your quote. Prices exclude applicable tax. Standard mounting supplies, setup, testing and a walkthrough are included. See{' '}
        <Link href="/pricing#assumptions" className="link">
          assumptions and exclusions
        </Link>
        .
      </p>
    </div>
  );
}

export function IncludedList({ className = 'mt-6' }: { className?: string }) {
  return <CheckList className={className} items={includedInStandardInstall} />;
}

export function AssumptionsGrid() {
  return (
    <dl className="grid gap-x-10 sm:grid-cols-2">
      {pricingAssumptions.map((a) => (
        <div key={a.title} className="border-t border-line py-6">
          <dt className="font-bold">{a.title}</dt>
          <dd className="mt-2 text-muted">{a.body}</dd>
        </div>
      ))}
    </dl>
  );
}

export function CtaBand({ areaName, areaSlug, title, body }: { areaName?: string; areaSlug?: string; title?: string; body?: string }) {
  const href = areaSlug ? `/request-an-estimate?area=${encodeURIComponent(areaSlug)}` : '/request-an-estimate';
  return (
    <section className="on-dark relative overflow-hidden bg-ink text-ivory" aria-labelledby="cta-title">
      <svg className="pointer-events-none absolute right-[-6rem] top-10 hidden h-[115%] text-ink-2 lg:block" viewBox="0 0 200 260" aria-hidden="true">
        <path d="M20 40 L190 4 L190 18 L34 54 L34 260 L20 260 Z" fill="currentColor" />
      </svg>
      <div className="wrap relative grid gap-8 py-20 md:grid-cols-[1.4fr_1fr] md:items-end md:py-24">
        <div>
          <Eyebrow>{areaName ? `Estimates in ${areaName}` : 'Start with a conversation'}</Eyebrow>
          <h2 id="cta-title" className="mt-4 text-[2.3rem] sm:text-[3rem]">
            {title ?? (areaName ? `Planning cameras or an alarm in ${areaName}?` : 'Tell us about your home. We’ll take it from there.')}
          </h2>
          <p className="mt-5 max-w-xl text-[1.1rem] text-muted-dark">
            {body ??
              'Send a short estimate request — it takes under a minute and commits you to nothing. We’ll reply during business hours to talk through your options and next steps.'}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row md:flex-col md:items-start">
          <ButtonLink href={href}>Request an estimate</ButtonLink>
          <a href={`mailto:${business.email}`} className="btn btn-secondary">
            Email {business.email}
          </a>
        </div>
      </div>
    </section>
  );
}

/** "Who you'll deal with": the owner's photo, name and bio. Renders nothing until business.founder is set. */
export function FounderCard({ className = '' }: { className?: string }) {
  const f = business.founder;
  if (!f) return null;
  return (
    <div className={`grid items-center gap-8 sm:grid-cols-[12rem_1fr] ${className}`}>
      {f.photo && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={f.photo} alt={`${f.name}, ${f.role}`} width={384} height={384} className="aspect-square w-48 rounded-full object-cover" loading="lazy" />
      )}
      <div>
        <Eyebrow>Who you’ll deal with</Eyebrow>
        <p className="mt-3 font-serif text-[1.9rem] leading-tight">{f.name}</p>
        <p className="text-[0.95rem] font-bold text-brass-deep">{f.role}</p>
        <p className="mt-4 max-w-xl text-[1.08rem] text-muted">{f.bio}</p>
        {business.phone && (
          <a href={`tel:${business.phone.e164}`} className="link mt-4 inline-block font-bold">
            Call or text {business.phone.display}
          </a>
        )}
      </div>
    </div>
  );
}
