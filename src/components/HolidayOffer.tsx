import { holidayOffer, offerActive } from '@/config/promotions';
import { ButtonLink } from './ui';

/** The holiday offer: one plain, quiet band. No email gate, no countdown. */
export function HolidayOffer({ id = 'holiday-offer' }: { id?: string }) {
  if (!offerActive()) return null;
  return (
    <section id={id} className="promo-live border-y border-line bg-paper" aria-labelledby={`${id}-title`}>
      <div className="wrap flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 id={`${id}-title`} className="text-[1.6rem] sm:text-[1.9rem]">
            {holidayOffer.name}: {holidayOffer.percentOff}% off labour until January 15
          </h2>
          <p className="mt-2 text-muted">
            Use code <strong className="font-mono tracking-[0.08em] text-ink">{holidayOffer.code}</strong> in your estimate request. It’s already filled in for you. Holiday prices are shown on our pricing pages.
          </p>
          <details className="mt-3 text-[0.9rem] text-muted">
            <summary className="cursor-pointer font-bold text-ink">Offer details</summary>
            <ul className="mt-2 space-y-1">
              {holidayOffer.terms.map((t) => (
                <li key={t}>· {t}</li>
              ))}
              <li>· Send your estimate request before {holidayOffer.endsLabel}, Toronto time; the discount is written into your quote.</li>
            </ul>
          </details>
        </div>
        <ButtonLink href="/request-an-estimate" className="flex-none">
          Request an estimate
        </ButtonLink>
      </div>
    </section>
  );
}
