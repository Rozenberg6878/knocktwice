import { describe, expect, it } from 'vitest';
import { estimateSchema, formDataToInput, isPhone, summarize } from '@/lib/estimate';

const valid = {
  name: 'Sam Example',
  phone: '416 555 0123',
  sensors: 'yes',
  doors: '2',
  windows: '6',
  cameras: 'yes',
  cameraCount: '3',
  alarmSystem: 'no',
};

describe('estimateSchema', () => {
  it('accepts a complete request', () => expect(estimateSchema.safeParse(valid).success).toBe(true));
  it('skips the follow-up counts when the answer is no', () => {
    const r = estimateSchema.parse({ name: 'Sam', phone: '4165550123', sensors: 'no', cameras: 'no', alarmSystem: 'yes', doors: '4' });
    expect(r.doors).toBe('');
  });
  it('requires name, phone and all three yes/no answers', () => {
    for (const k of ['name', 'phone', 'sensors', 'cameras', 'alarmSystem']) {
      const r = estimateSchema.safeParse({ ...valid, [k]: '' });
      expect(r.success).toBe(false);
      expect(r.error?.issues[0].path).toEqual([k]);
    }
  });
  it('asks how many doors, windows and cameras when the answer is yes', () => {
    expect(estimateSchema.safeParse({ ...valid, doors: '' }).error?.issues[0].path).toEqual(['doors']);
    expect(estimateSchema.safeParse({ ...valid, windows: '' }).error?.issues[0].path).toEqual(['windows']);
    expect(estimateSchema.safeParse({ ...valid, doors: '0', windows: '0' }).success).toBe(false);
    expect(estimateSchema.safeParse({ ...valid, doors: '0', windows: '3' }).success).toBe(true);
    expect(estimateSchema.safeParse({ ...valid, cameraCount: '0' }).error?.issues[0].path).toEqual(['cameraCount']);
    expect(estimateSchema.safeParse({ ...valid, cameraCount: 'lots' }).success).toBe(false);
  });
  it('recognises phone numbers', () => {
    expect(isPhone(' (416) 555-0123 ')).toBe(true);
    expect(isPhone('+1 416 555 0123')).toBe(true);
    expect(isPhone('555-0123')).toBe(false);
    expect(isPhone('sam@example.com')).toBe(false);
  });
  it('rejects unknown areas', () => {
    expect(estimateSchema.safeParse({ ...valid, area: 'atlantis' }).success).toBe(false);
    expect(estimateSchema.safeParse({ ...valid, area: 'barrie' }).success).toBe(true);
  });
  it('strips control characters', () => expect(estimateSchema.parse({ ...valid, name: 'Sam\u0000 Example' }).name).toBe('Sam Example'));
  it('round-trips a urlencoded form submission', () => {
    const fd = new FormData();
    for (const [k, v] of Object.entries(valid)) fd.append(k, v);
    expect(estimateSchema.safeParse(formDataToInput(fd)).success).toBe(true);
  });
  it('summarises the answers', () => {
    const text = summarize(estimateSchema.parse({ ...valid, area: 'barrie' }));
    expect(text).toContain('Phone: 416 555 0123');
    expect(text).toContain('Door/window sensors: Yes (2 doors, 6 windows)');
    expect(text).toContain('Cameras: Yes (3 cameras)');
    expect(text).toContain('In-house alarm system (arm/lock the house): No');
    expect(text).toContain('Area: Barrie');
  });
});
