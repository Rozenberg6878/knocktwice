import { describe, expect, it } from 'vitest';
import { articles } from '@/content/articles';
import { indexablePaths } from '@/lib/routes';
import { faqSchema, labourOffers, offersFor, organizationSchema, serviceSchema } from '@/lib/schema';
import { activeLocations } from '@/config/locations';
import { pricing } from '@/config/pricing';

/** Outbound links in guides may only point at these authoritative sources. */
const TRUSTED_HOSTS = ['www.tps.ca', 'www.priv.gc.ca', 'esasafe.com'];

const linksIn = (text: string) => [...text.matchAll(/\[[^\]]+\]\(([^)\s]+)\)/g)].map((m) => m[1]);
const articleTexts = (a: (typeof articles)[number]) =>
  a.body.flatMap((b) => (b.type === 'list' ? b.items : b.type === 'compare' ? [] : [b.text]));

describe('guides', () => {
  const pages = new Set(indexablePaths().map((p) => p.path));

  it('have unique slugs', () => expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length));

  it('link internally only to indexable pages', () => {
    for (const a of articles)
      for (const href of articleTexts(a).flatMap(linksIn).filter((h) => h.startsWith('/'))) {
        expect(pages.has(href.split('#')[0]), `${a.slug} → ${href}`).toBe(true);
      }
  });

  it('link externally only to trusted sources, over https', () => {
    const external = articles.flatMap((a) => [...articleTexts(a).flatMap(linksIn), ...(a.sources ?? []).map((s) => s.url)]).filter((h) => !h.startsWith('/'));
    for (const href of external) {
      const u = new URL(href);
      expect(u.protocol, href).toBe('https:');
      expect(TRUSTED_HOSTS, href).toContain(u.hostname);
    }
  });

  it('list every outside page they link to as a source', () => {
    for (const a of articles) {
      const sources = new Set((a.sources ?? []).map((s) => s.url));
      for (const href of articleTexts(a).flatMap(linksIn).filter((h) => !h.startsWith('/'))) expect(sources.has(href), `${a.slug} → ${href}`).toBe(true);
    }
  });

  it('follow every question heading with a short answer', () => {
    for (const a of articles)
      a.body.forEach((b, i) => {
        if (b.type === 'h2' && b.text.endsWith('?') && a.published >= '2026-12-22') {
          expect(a.body[i + 1]?.type, `${a.slug}: "${b.text}"`).toBe('answer');
        }
      });
  });

  it('never call estimates free', () => {
    for (const a of articles) expect(JSON.stringify(a).toLowerCase(), a.slug).not.toMatch(/free (estimate|quote)/);
  });
});

describe('structured data', () => {
  it('prices offers exactly as the price list', () => {
    const prices = labourOffers().map((o) => o.price);
    if (!pricing.published) return expect(prices).toEqual([]);
    expect(prices).toEqual([pricing.cameras.first, pricing.cameras.additional, pricing.doorbell.standalone, pricing.doorbell.addOn, pricing.alarm.starter, pricing.troubleshooting.firstHour]);
    for (const o of labourOffers()) expect(o.priceCurrency).toBe('CAD');
  });

  it('picks the offers that belong to a service', () => {
    if (!pricing.published) return;
    expect(offersFor(['doorbell']).map((o) => o.price)).toEqual([pricing.doorbell.standalone, pricing.doorbell.addOn]);
    expect(offersFor([])).toEqual([]);
  });

  it('gives every service-area page its own place, coordinates and map', () => {
    for (const l of activeLocations()) {
      const s = serviceSchema({ name: 'n', description: 'd', path: `/service-areas/${l.slug}`, place: l });
      expect(s.areaServed).toHaveLength(1);
      expect(s.areaServed[0], l.slug).toMatchObject({ name: `${l.name}, Ontario`, geo: { latitude: l.lat, longitude: l.lng } });
      expect(JSON.stringify(s), l.slug).toContain('openstreetmap.org');
    }
  });

  it('builds FAQPage markup from visible questions', () => {
    const s = faqSchema([{ q: 'Q?', a: 'A.' }]);
    expect(s['@type']).toBe('FAQPage');
    expect(s.mainEntity[0]).toEqual({ '@type': 'Question', name: 'Q?', acceptedAnswer: { '@type': 'Answer', text: 'A.' } });
  });

  it('describes the business as an entity with topics and an area', () => {
    const org = organizationSchema() as Record<string, unknown>;
    expect(org['@id']).toMatch(/#organization$/);
    expect((org.knowsAbout as unknown[]).length).toBeGreaterThan(5);
    expect((org.areaServed as unknown[]).length).toBeGreaterThan(5);
    expect(org).not.toHaveProperty('address');
  });
});
