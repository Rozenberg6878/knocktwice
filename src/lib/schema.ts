import { business } from '@/config/business';
import { activeLocations, locationMapUrl, type Location } from '@/config/locations';
import { pricing } from '@/config/pricing';
import { enabledServices, serviceHref } from '@/config/services';
import { absoluteUrl } from './seo';

/** Ontario, as the place every city we serve sits in. */
const ONTARIO = { '@type': 'AdministrativeArea', name: 'Ontario', sameAs: 'https://en.wikipedia.org/wiki/Ontario' };
const city = (name: string) => ({ '@type': 'City', name: `${name}, Ontario`, containedInPlace: ONTARIO });

/**
 * The topics the business is an authority on, tied to their Wikipedia entities so
 * search engines and AI assistants can resolve exactly what we mean.
 */
export const TOPIC_ENTITIES = {
  homeSecurity: { '@type': 'Thing', name: 'Home security', sameAs: 'https://en.wikipedia.org/wiki/Home_security' },
  securityCamera: { '@type': 'Thing', name: 'Security camera', sameAs: 'https://en.wikipedia.org/wiki/Closed-circuit_television_camera' },
  videoDoorbell: { '@type': 'Thing', name: 'Video doorbell', sameAs: 'https://en.wikipedia.org/wiki/Smart_doorbell' },
  securityAlarm: { '@type': 'Thing', name: 'Security alarm', sameAs: 'https://en.wikipedia.org/wiki/Security_alarm' },
  motionDetector: { '@type': 'Thing', name: 'Motion detector', sameAs: 'https://en.wikipedia.org/wiki/Motion_detector' },
  wifi: { '@type': 'Thing', name: 'Wi-Fi', sameAs: 'https://en.wikipedia.org/wiki/Wi-Fi' },
  burglary: { '@type': 'Thing', name: 'Burglary', sameAs: 'https://en.wikipedia.org/wiki/Burglary' },
  motorVehicleTheft: { '@type': 'Thing', name: 'Motor vehicle theft', sameAs: 'https://en.wikipedia.org/wiki/Motor_vehicle_theft' },
  privacy: { '@type': 'Thing', name: 'Privacy', sameAs: 'https://en.wikipedia.org/wiki/Privacy' },
  lithiumIonBattery: { '@type': 'Thing', name: 'Lithium-ion battery', sameAs: 'https://en.wikipedia.org/wiki/Lithium-ion_battery' },
  gta: { '@type': 'Place', name: 'Greater Toronto Area', sameAs: 'https://en.wikipedia.org/wiki/Greater_Toronto_Area' },
} as const;
export type TopicKey = keyof typeof TOPIC_ENTITIES;

const price = (amount: number, name: string, url: string) => ({
  '@type': 'Offer',
  name,
  url: absoluteUrl(url),
  priceCurrency: pricing.currency,
  price: amount,
  priceSpecification: { '@type': 'UnitPriceSpecification', price: amount, priceCurrency: pricing.currency, valueAddedTaxIncluded: false },
  description: 'Installation labour only. Equipment, subscriptions and tax are extra.',
  seller: { '@id': `${business.url}/#organization` },
});

/** Published labour prices, as schema.org Offers. Empty while prices are not published. */
export function labourOffers() {
  if (!pricing.published) return [];
  const p = pricing;
  return [
    price(p.cameras.first, 'First security camera installation', serviceHref('security-camera-installation')),
    price(p.cameras.additional, 'Each additional security camera installed on the same visit', serviceHref('security-camera-installation')),
    price(p.doorbell.standalone, 'Video doorbell installation', serviceHref('video-doorbell-installation')),
    price(p.doorbell.addOn, 'Video doorbell added to another installation', serviceHref('video-doorbell-installation')),
    price(p.alarm.starter, 'Starter wireless alarm installation', serviceHref('wireless-alarm-installation')),
    price(p.troubleshooting.firstHour, 'Troubleshooting visit including the first hour', serviceHref('troubleshooting-and-support')),
  ];
}

/** Offers that belong to one service page, by the service's price keys. */
export function offersFor(keys: readonly ('cameras' | 'doorbell' | 'alarm' | 'troubleshooting')[]) {
  const all = labourOffers();
  const byKey: Record<string, string[]> = {
    cameras: ['First security camera installation', 'Each additional security camera installed on the same visit'],
    doorbell: ['Video doorbell installation', 'Video doorbell added to another installation'],
    alarm: ['Starter wireless alarm installation'],
    troubleshooting: ['Troubleshooting visit including the first hour'],
  };
  const names = new Set(keys.flatMap((k) => byKey[k] ?? []));
  return all.filter((o) => names.has(o.name));
}

/**
 * One business entity, referenced by @id everywhere. We deliberately use
 * Organization (not LocalBusiness) because there is no public street address,
 * and we never invent one. Fields without confirmed values are omitted.
 */
export const BUSINESS_ID = `${business.url}/#organization`;

export function organizationSchema() {
  const sameAs = [...business.social.map((s) => s.url), ...(business.googleBusinessProfileUrl ? [business.googleBusinessProfileUrl] : [])];
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': BUSINESS_ID,
    name: business.name,
    url: business.url,
    logo: absoluteUrl('/brand/logo-dark.png'),
    email: business.email,
    ...(business.phone ? { telephone: business.phone.e164 } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(business.googleBusinessProfileUrl ? { hasMap: business.googleBusinessProfileUrl } : {}),
    ...(business.phone
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            telephone: business.phone.e164,
            email: business.email,
            areaServed: 'CA-ON',
            availableLanguage: 'English',
            hoursAvailable: business.hoursSchema.map((h) => ({
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: h.days,
              opens: h.opens,
              closes: h.closes,
            })),
          },
        }
      : {}),
    areaServed: activeLocations().map((l) => city(l.name)),
    slogan: 'Real guests knock twice.',
    description:
      'Knock Twice Security Systems installs home security cameras, video doorbells and wireless alarm systems for homeowners in Toronto and the Greater Toronto Area, including equipment the homeowner already owns.',
    image: absoluteUrl('/og-image.png'),
    knowsAbout: Object.values(TOPIC_ENTITIES).filter((t) => t['@type'] === 'Thing'),
    ...(labourOffers().length
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: 'Home security installation services',
            itemListElement: enabledServices().map((sv) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', '@id': `${absoluteUrl(serviceHref(sv.slug))}#service`, name: sv.name },
            })),
          },
        }
      : {}),
  };
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${business.url}/#website`,
    url: business.url,
    name: business.name,
    publisher: { '@id': BUSINESS_ID },
    inLanguage: 'en-CA',
  };
}

/** A municipality we serve, with its centre point and map. It marks where we work, not an office. */
const mappedPlace = (l: Location) => ({
  ...city(l.name),
  geo: { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lng },
  hasMap: locationMapUrl(l),
});

export function serviceSchema(opts: {
  name: string;
  description: string;
  path: string;
  areas?: string[];
  /** A single service-area page: marks up the place with its coordinates and map. */
  place?: Location;
  serviceType?: string;
  offers?: ReturnType<typeof labourOffers>;
  about?: TopicKey[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${absoluteUrl(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType ?? opts.name,
    description: opts.description,
    url: absoluteUrl(opts.path),
    provider: { '@id': BUSINESS_ID },
    audience: { '@type': 'Audience', audienceType: 'Homeowners' },
    areaServed: opts.place ? [mappedPlace(opts.place)] : (opts.areas ?? activeLocations().map((l) => l.name)).map(city),
    ...(opts.offers?.length ? { offers: opts.offers } : {}),
    ...(opts.about?.length ? { about: opts.about.map((k) => TOPIC_ENTITIES[k]) } : {}),
  };
}

/** FAQPage markup for questions that are visibly answered on the page. */
export function faqSchema(items: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
  };
}

export function articleSchema(a: {
  title: string;
  description: string;
  path: string;
  published: string;
  updated?: string;
  about?: TopicKey[];
  mentions?: TopicKey[];
  citations?: { name: string; url: string }[];
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${absoluteUrl(a.path)}#article`,
    isPartOf: { '@id': `${business.url}/#website` },
    headline: a.title,
    description: a.description,
    mainEntityOfPage: absoluteUrl(a.path),
    datePublished: a.published,
    dateModified: a.updated ?? a.published,
    author: { '@id': BUSINESS_ID },
    publisher: { '@id': BUSINESS_ID },
    image: absoluteUrl('/og-image.png'),
    inLanguage: 'en-CA',
    ...(a.about?.length ? { about: a.about.map((k) => TOPIC_ENTITIES[k]) } : {}),
    ...(a.mentions?.length ? { mentions: a.mentions.map((k) => TOPIC_ENTITIES[k]) } : {}),
    ...(a.citations?.length ? { citation: a.citations.map((c) => ({ '@type': 'CreativeWork', name: c.name, url: c.url })) } : {}),
  };
}

/** Serialize JSON-LD safely for an inline <script> (prevents </script> breakouts). */
export const jsonLdString = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
