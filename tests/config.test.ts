import { describe, expect, it } from 'vitest';
import { activeLocations, locations, nearbyLocations, getLocation } from '@/config/locations';
import { locationFaqs, locationTitle } from '@/content/locationCopy';
import { formatPrice, pricing } from '@/config/pricing';
import { indexablePaths } from '@/lib/routes';
import { rateLimit, _resetRateLimits } from '@/lib/rateLimit';
import { business } from '@/config/business';
import { optionalServices } from '@/config/services';

describe('locations', () => {
  it('has unique slugs', () => expect(new Set(locations.map((l) => l.slug)).size).toBe(locations.length));
  it('covers every required municipality', () => {
    const required = ['toronto', 'mississauga', 'brampton', 'caledon', 'vaughan', 'markham', 'richmond-hill', 'aurora', 'newmarket', 'king', 'whitchurch-stouffville', 'east-gwillimbury', 'georgina', 'pickering', 'ajax', 'whitby', 'oshawa', 'clarington', 'scugog', 'uxbridge', 'brock', 'oakville', 'burlington', 'milton', 'halton-hills', 'barrie', 'innisfil', 'bradford-west-gwillimbury', 'new-tecumseth', 'essa', 'springwater', 'oro-medonte', 'orillia', 'hamilton'];
    for (const r of required) expect(getLocation(r), r).toBeDefined();
  });
  it('never labels Barrie, Innisfil, Orillia or Hamilton as GTA', () => {
    for (const s of ['barrie', 'innisfil', 'orillia', 'hamilton']) {
      const l = getLocation(s)!;
      expect(l.group).toBe('nearby');
      expect(l.governance.toLowerCase()).toContain('not part of the gta');
    }
  });
  it('uses plausible southern-Ontario coordinates', () => {
    for (const l of locations) {
      expect(l.lat).toBeGreaterThan(43.1);
      expect(l.lat).toBeLessThan(44.8);
      expect(l.lng).toBeGreaterThan(-80.2);
      expect(l.lng).toBeLessThan(-78.4);
    }
  });
  it('has unique intros (no city-name swapping)', () => {
    const intros = locations.map((l) => l.intro.replaceAll(l.name, '{CITY}'));
    expect(new Set(intros).size).toBe(intros.length);
  });
  it('answers cost and monitoring questions on every area page, from the price list', () => {
    for (const l of locations) {
      const faqs = locationFaqs(l);
      expect(new Set(faqs.map((f) => f.q)).size, l.slug).toBe(faqs.length);
      if (pricing.published) expect(faqs.find((f) => f.q.startsWith('How much'))?.a, l.slug).toContain(formatPrice(pricing.cameras.first));
      expect(faqs.find((f) => f.q.startsWith('Do you offer alarm monitoring'))?.a, l.slug).toContain('We don’t provide');
    }
  });
  it('has unique area titles short enough for search results', () => {
    const titles = locations.map(locationTitle);
    expect(new Set(titles).size).toBe(titles.length);
    for (const l of locations.filter((x) => x.seoTitle)) expect(l.seoTitle!.length, l.slug).toBeLessThanOrEqual(52);
  });
  it('finds nearby areas by distance', () => {
    const near = nearbyLocations(getLocation('barrie')!, 3).map((l) => l.slug);
    expect(near).toContain('innisfil');
    expect(near).not.toContain('hamilton');
  });
});

describe('sitemap rules', () => {
  const paths = indexablePaths().map((p) => p.path);
  it('excludes draft locations', () => {
    for (const l of activeLocations().filter((x) => x.status === 'draft')) expect(paths).not.toContain(`/service-areas/${l.slug}`);
  });
  it('tells Google when area pages last changed', () => {
    for (const p of indexablePaths().filter((x) => x.path.startsWith('/service-areas/'))) expect(p.lastModified, p.path).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
  it('includes published locations', () => expect(paths).toContain('/service-areas/toronto'));
  it('excludes unreviewed legal pages', () => {
    if (!business.legalPagesReviewed) expect(paths.some((p) => p.startsWith('/legal/'))).toBe(false);
  });
  it('excludes utility pages', () => {
    expect(paths).not.toContain('/request-an-estimate/received');
    expect(paths).not.toContain('/request-an-estimate/not-sent');
  });
});

describe('launch-safety defaults', () => {
  it('does not publish unconfirmed details', () => {
    // Phone confirmed by the owner: must be a real 10-digit Ontario number in E.164.
    if (business.phone) expect(business.phone.e164).toMatch(/^\+1\d{10}$/);
    expect(business.threeHourResponseGuarantee).toBe(false);
    expect(business.insurance).toBeNull();
  });
  it('keeps specialist services and uploads off', () => {
    expect(optionalServices.wiredCameras.enabled).toBe(false);
    expect(optionalServices.professionalMonitoring.enabled).toBe(false);
    expect(optionalServices.electricalWork.enabled).toBe(false);
    expect(optionalServices.photoUploads.enabled).toBe(false);
  });
});

describe('rateLimit', () => {
  it('blocks after the limit within the window and recovers after it', () => {
    _resetRateLimits();
    const t = 1_000_000;
    for (let i = 0; i < 3; i++) expect(rateLimit('k', 3, 1000, t + i).ok).toBe(true);
    expect(rateLimit('k', 3, 1000, t + 10).ok).toBe(false);
    expect(rateLimit('k', 3, 1000, t + 2000).ok).toBe(true);
  });
});
