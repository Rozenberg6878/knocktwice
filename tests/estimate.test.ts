import { describe, expect, it } from 'vitest';
import { contactKind, estimateSchema, formDataToInput, summarize } from '@/lib/estimate';

const valid = {
  name: 'Sam Example',
  contact: 'sam@example.com',
  services: ['cameras', 'doorbell'],
  details: 'Front door and driveway.',
};

describe('estimateSchema', () => {
  it('accepts a complete request', () => expect(estimateSchema.safeParse(valid).success).toBe(true));
  it('needs only a name and a phone or email', () => {
    expect(estimateSchema.safeParse({ name: 'Sam', contact: '416-555-0123' }).success).toBe(true);
    expect(estimateSchema.safeParse({ name: 'Sam', contact: 'sam@example.com' }).success).toBe(true);
  });
  it('requires a name and a usable contact', () => {
    expect(estimateSchema.safeParse({ ...valid, name: '' }).success).toBe(false);
    const r = estimateSchema.safeParse({ ...valid, contact: 'call me' });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(['contact']);
    expect(estimateSchema.safeParse({ ...valid, contact: '555-0123' }).success).toBe(false);
  });
  it('tells phone numbers from emails', () => {
    expect(contactKind(' (416) 555-0123 ')).toBe('phone');
    expect(contactKind('+1 416 555 0123')).toBe('phone');
    expect(contactKind('a@b.ca')).toBe('email');
    expect(contactKind('nope')).toBe(null);
  });
  it('rejects unknown option values and areas', () => {
    expect(estimateSchema.safeParse({ ...valid, services: ['monitoring'] }).success).toBe(false);
    expect(estimateSchema.safeParse({ ...valid, area: 'atlantis' }).success).toBe(false);
    expect(estimateSchema.safeParse({ ...valid, area: 'barrie' }).success).toBe(true);
  });
  it('rejects oversized text', () => expect(estimateSchema.safeParse({ ...valid, details: 'x'.repeat(2001) }).success).toBe(false));
  it('strips control characters', () => {
    const r = estimateSchema.parse({ ...valid, name: 'Sam\u0000 Example' });
    expect(r.name).toBe('Sam Example');
  });
  it('round-trips a urlencoded form submission', () => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(valid)) {
      if (Array.isArray(v)) v.forEach((x) => fd.append(k, x));
      else fd.append(k, v);
    }
    expect(estimateSchema.safeParse(formDataToInput(fd)).success).toBe(true);
  });
  it('summarises with readable labels', () => {
    const text = summarize(estimateSchema.parse({ ...valid, area: 'barrie' }));
    expect(text).toContain('Area: Barrie');
    expect(text).toContain('Phone or email: sam@example.com');
    expect(text).toContain('Security camera installation, Video doorbell installation');
  });
});
