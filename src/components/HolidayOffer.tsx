import { holidayOffer, offerActive } from '@/config/promotions';
import { Eyebrow } from './ui';
import { Countdown } from './Countdown';
import { KnockToUnlock } from './KnockToUnlock';

/** The holiday offer: live countdown plus the "knock to unlock" email door. */
export function HolidayOffer({ id = 'holiday-offer' }: { id?: string }) {
  if (!offerActive()) return null;
  return (
    <section id={id} className="kt-holiday on-dark promo-live relative overflow-hidden bg-[#14110f] text-ivory" aria-labelledby={`${id}-title`}>
      <div className="kt-snow" aria-hidden="true" />
      <div className="wrap relative grid gap-12 py-16 lg:grid-cols-[1.05fr_1fr] lg:items-center lg:py-24">
        <div>
          <Eyebrow>{holidayOffer.name} · until January 15</Eyebrow>
          <h2 id={`${id}-title`} className="mt-5 text-[3rem] leading-[1] sm:text-[4.4rem]">
            Knock twice.
            <br />
            <em className="font-[450] text-brass-light">Save {holidayOffer.percentOff}%.</em>
          </h2>
          <p className="mt-6 max-w-lg text-[1.15rem] text-muted-dark">
            Drop your email through our letterbox and the door opens on {holidayOffer.percentOff}% off every installation and troubleshooting visit: cameras, alarms, doorbells and equipment you already own.
          </p>
          <p className="mt-9 text-[0.8rem] font-bold uppercase tracking-[0.2em] text-brass-light">The door closes in</p>
          <Countdown size="lg" className="mt-3" />
          <details className="mt-8 max-w-lg text-[0.9rem] text-muted-dark">
            <summary className="cursor-pointer font-bold text-ivory">Offer details</summary>
            <ul className="mt-2 space-y-1">
              {holidayOffer.terms.map((t) => (
                <li key={t}>· {t}</li>
              ))}
              <li>· Ends {holidayOffer.endsLabel}, Toronto time.</li>
            </ul>
          </details>
        </div>
        <KnockToUnlock />
      </div>
    </section>
  );
}
