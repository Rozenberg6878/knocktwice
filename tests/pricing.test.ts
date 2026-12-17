import { describe, expect, it } from 'vitest';
import { accessoryLabour, builderSettings, calculateLabour, calculateTroubleshooting, equipment, pricing } from '@/config/pricing';
import { brands, suppliedBrands } from '@/config/brands';

describe('pricing configuration', () => {
  it('matches the published labour prices', () => {
    expect(pricing.cameras).toEqual({ first: 149, additional: 85 });
    expect(pricing.doorbell).toEqual({ standalone: 149, addOn: 94 });
    expect(pricing.alarm.starter).toBe(298);
    expect(pricing.alarm.extraContactSensor).toBe(26);
    expect(pricing.alarm.extraMotionSensor).toBe(30);
    expect(pricing.alarm.extraKeypad).toBe(51);
    expect(pricing.troubleshooting).toEqual({ firstHour: 128, additionalHourly: 72 });
    expect(pricing.alarm.starterIncludes).toEqual({ panels: 1, keypads: 1, contactSensors: 4, motionSensors: 1 });
  });
  it('is published', () => {
    expect(pricing.published).toBe(true);
  });
});

describe('calculateLabour', () => {
  it('prices one camera', () => expect(calculateLabour({ cameras: 1 }).total).toBe(149));
  it('prices additional cameras on the same visit', () => expect(calculateLabour({ cameras: 4 }).total).toBe(149 + 3 * 85));
  it('prices a standalone doorbell', () => expect(calculateLabour({ doorbell: true }).total).toBe(149));
  it('discounts a doorbell added to a camera install', () => expect(calculateLabour({ cameras: 2, doorbell: true }).total).toBe(149 + 85 + 94));
  it('discounts a doorbell added to an alarm install', () => expect(calculateLabour({ alarmStarter: true, doorbell: true }).total).toBe(298 + 94));
  it('prices alarm extras', () =>
    expect(calculateLabour({ alarmStarter: true, extraContactSensors: 2, extraMotionSensors: 1, extraKeypads: 1 }).total).toBe(298 + 52 + 30 + 51));
  it('ignores alarm extras without a starter installation', () => expect(calculateLabour({ extraContactSensors: 3 }).total).toBe(0));
  it('ignores negative and fractional quantities safely', () => {
    expect(calculateLabour({ cameras: -2 }).total).toBe(0);
    expect(calculateLabour({ cameras: 2.7 }).total).toBe(149 + 85);
    expect(calculateLabour({ cameras: Number.NaN }).total).toBe(0);
  });
  it('itemises line totals that sum to the total', () => {
    const r = calculateLabour({ cameras: 3, alarmStarter: true, extraContactSensors: 1, doorbell: true });
    expect(r.items.reduce((s, i) => s + i.total, 0)).toBe(r.total);
    expect(r.total).toBe(149 + 2 * 85 + 298 + 26 + 94);
  });
});

describe('calculateTroubleshooting', () => {
  it('includes the first hour', () => expect(calculateTroubleshooting(1)).toBe(128));
  it('never charges less than the first hour', () => expect(calculateTroubleshooting(0)).toBe(128));
  it('adds approved hours', () => expect(calculateTroubleshooting(3)).toBe(128 + 2 * 72));
});

describe('equipment and package configuration', () => {
  it('prices every equipment item as a positive amount or null (quoted after we confirm the model)', () => {
    for (const [k, item] of Object.entries(equipment)) {
      expect(item.label, k).toBeTruthy();
      if (item.price !== null) expect(item.price, k).toBeGreaterThan(0);
    }
  });
  it('has non-negative accessory labour', () => {
    for (const v of Object.values(accessoryLabour)) if (v !== null) expect(v).toBeGreaterThanOrEqual(0);
  });
  it('has a sensible camera limit and discount', () => {
    if (builderSettings.maxCameras !== null) expect(builderSettings.maxCameras).toBeGreaterThan(4);
    if (builderSettings.packageDiscount) expect(builderSettings.packageDiscount.amountOff).toBeGreaterThan(0);
  });
  it('only supplies brands that are in the installed-brands list', () => {
    const names = brands.map((b) => b.name);
    for (const b of suppliedBrands) expect(names).toContain(b);
  });
});
