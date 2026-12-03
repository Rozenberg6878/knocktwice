/**
 * PROMOTIONS: the holiday offer shown in the site banner, on the homepage
 * and next to every price.
 *
 * Keep it honest (Competition Act):
 *  - `endsAt` is a real deadline. The countdown never resets, and the offer
 *    switches itself off when it passes (the site also rebuilds daily).
 *  - Don't extend it again and again: a "sale" that never ends is misleading.
 *  - The regular prices in pricing.ts must be the prices you actually charge
 *    once the offer ends.
 * To turn it off early, set `enabled: false`.
 */
export const holidayOffer = {
  enabled: true,
  name: 'Holiday special',
  percentOff: 30,
  /** Toronto time. -05:00 is Eastern Standard Time. */
  endsAt: '2027-01-15T23:59:59-05:00',
  endsLabel: 'January 15, 2027 at 11:59 pm',
  /** Shown once a visitor unlocks the offer with their email. Quote it in your estimate request. */
  code: 'KNOCK30',
  terms: [
    '30% off our listed labour prices for installation and troubleshooting.',
    'Unlock it with your email, then send your estimate request before the offer ends; the discount is written into your quote.',
    'Equipment, subscriptions, travel charges and tax are not discounted.',
    'Can’t be combined with other offers.',
  ],
};

export const offerEnd = () => new Date(holidayOffer.endsAt).getTime();

/** Active at build time? (The browser re-checks, so it also ends on time between builds.) */
export const offerActive = (now = Date.now()) => holidayOffer.enabled && now < offerEnd();

export const holidayPrice = (n: number) => Math.round(n * (1 - holidayOffer.percentOff / 100));
