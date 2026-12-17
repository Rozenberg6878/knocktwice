import { describe, expect, it } from 'vitest';
import {
  applyHomeSize,
  decodeBuild,
  encodeBuild,
  estimateBuild,
  newConfig,
  packageFromPrices,
  packages,
  setQty,
  summarizeBuild,
  type EstimateOptions,
} from '@/lib/builder';
import { equipment, type EquipmentKey } from '@/config/pricing';

/**
 * Test fixture prices. These are NOT the site's prices (those live in
 * src/config/pricing.ts); they just make the maths easy to check.
 */
const price = (k: EquipmentKey) =>
  ({
    outdoorCamera: 100,
    indoorCamera: 50,
    floodlightCamera: 200,
    doorbell: 120,
    chime: 30,
    solarPanel: 40,
    storage: 60,
    alarmKit: 300,
    contactSensor: 20,
    motionSensor: 25,
    keypad: 45,
  })[k];

const priced: EstimateOptions = {
  showPrices: true,
  equipment: Object.fromEntries(Object.entries(equipment).map(([k, v]) => [k, { ...v, price: price(k as EquipmentKey) }])) as EstimateOptions['equipment'],
  accessoryLabour: { chime: 10, solarPanel: 15, storage: 20 },
  maxCameras: 16,
  packageDiscount: null,
};

const unpriced: EstimateOptions = {
  ...priced,
  equipment: Object.fromEntries(Object.entries(equipment).map(([k, v]) => [k, { ...v, price: null }])) as EstimateOptions['equipment'],
  accessoryLabour: { chime: null, solarPanel: null, storage: null },
  maxCameras: null,
};

describe('packages', () => {
  it('has the three starter packages plus "build your own"', () =>
    expect(packages.map((p) => p.id)).toEqual(['doorbell', 'driveway', 'whole-home', 'custom']));
  it('pre-fills the configurator from a package', () => {
    expect(newConfig('doorbell').qty).toMatchObject({ doorbell: 1, outdoorCamera: 0, chime: 0 });
    expect(newConfig('driveway').qty).toMatchObject({ outdoorCamera: 2, doorbell: 1, indoorCamera: 0 });
    expect(newConfig('whole-home').qty).toMatchObject({ outdoorCamera: 4, doorbell: 1, indoorCamera: 1 });
    expect(Object.values(newConfig('custom').qty).every((n) => n === 0)).toBe(true);
  });
  it('says "add as many cameras as you need" on Whole Home', () =>
    expect(packages.find((p) => p.id === 'whole-home')!.note).toContain('Add as many cameras as you need'));
  it('prices the Driveway package both ways', () => {
    // Labour: first camera 149 + additional 85 + doorbell add-on 94 = 328
    const own = estimateBuild(newConfig('driveway', 'own'), priced);
    expect(own.labourTotal).toBe(328);
    expect(own.equipmentTotal).toBe(0);
    expect(own.total).toBe(328);
    const supply = estimateBuild(newConfig('driveway', 'supply'), priced);
    expect(supply.equipmentTotal).toBe(2 * 100 + 120);
    expect(supply.total).toBe(328 + 320);
    expect(packageFromPrices('driveway', priced)).toEqual({ own: 328, supply: 648 });
  });
  it('has no "we supply" from-price while equipment is unpriced', () =>
    expect(packageFromPrices('whole-home', unpriced)).toEqual({ own: 149 + 4 * 85 + 94, supply: null }));
  it('has no from-price for "build your own"', () => expect(packageFromPrices('custom', priced)).toEqual({ own: null, supply: null }));
});

describe('configurator maths', () => {
  it('adds and removes items', () => {
    let c = newConfig('doorbell', 'own');
    c = setQty(c, 'outdoorCamera', 1);
    expect(estimateBuild(c, priced).labourTotal).toBe(149 + 94);
    c = setQty(c, 'outdoorCamera', 0);
    expect(estimateBuild(c, priced).labourTotal).toBe(149); // doorbell standalone again
  });
  it('total = labour + equipment', () => {
    let c = newConfig('whole-home', 'supply');
    c = setQty(c, 'solarPanel', 2);
    c = setQty(c, 'alarmKit', 1);
    c = setQty(c, 'contactSensor', 3);
    const e = estimateBuild(c, priced);
    expect(e.total).toBe(e.labourTotal + e.equipmentTotal);
    expect(e.labourTotal).toBe(e.labourItems.reduce((s, i) => s + i.total, 0));
    expect(e.equipmentTotal).toBe(4 * 100 + 120 + 50 + 2 * 40 + 300 + 3 * 20);
  });
  it('charges equipment only for supplied items in mix mode', () => {
    let c = newConfig('driveway', 'mix');
    c = { ...c, supply: { ...c.supply, doorbell: false } };
    const e = estimateBuild(c, priced);
    expect(e.equipmentTotal).toBe(200);
    expect(e.lines.find((l) => l.key === 'doorbell')!.supplied).toBe(false);
    expect(e.labourTotal).toBe(328); // labour does not depend on who supplies
  });
  it('ignores the per-line switch outside mix mode', () => {
    const c = newConfig('driveway', 'own');
    c.supply.doorbell = true;
    expect(estimateBuild(c, priced).equipmentTotal).toBe(0);
  });
  it('counts a second doorbell at the add-on price', () =>
    expect(estimateBuild(setQty(newConfig('doorbell', 'own'), 'doorbell', 2), priced).labourTotal).toBe(149 + 94));
  it('counts alarm extras only with a starter kit', () => {
    const c = setQty(newConfig(null, 'own'), 'contactSensor', 4);
    expect(estimateBuild(c, priced).empty).toBe(true);
    const withKit = estimateBuild(setQty(c, 'alarmKit', 1), priced);
    expect(withKit.labourTotal).toBe(298 + 4 * 26);
  });
  it('lists unpriced equipment and accessory labour as pending, and leaves them out of the total', () => {
    const c = setQty(newConfig('doorbell', 'supply'), 'chime', 1);
    const e = estimateBuild(c, unpriced);
    expect(e.equipmentTotal).toBe(0);
    expect(e.total).toBe(149);
    expect(e.pending).toEqual(['Installing doorbell chime', 'Video doorbell', 'Doorbell chime']);
  });
  it('clamps quantities to whole numbers within limits', () => {
    const c = newConfig(null);
    expect(setQty(c, 'outdoorCamera', -3).qty.outdoorCamera).toBe(0);
    expect(setQty(c, 'outdoorCamera', 2.8).qty.outdoorCamera).toBe(2);
    expect(setQty(c, 'outdoorCamera', Number.NaN).qty.outdoorCamera).toBe(0);
    expect(setQty(c, 'alarmKit', 5).qty.alarmKit).toBe(1);
    expect(setQty(c, 'doorbell', 999).qty.doorbell).toBe(4);
  });
  it('switches to a custom quote above the camera limit', () => {
    let c = setQty(newConfig(null, 'own'), 'outdoorCamera', 12);
    c = setQty(c, 'indoorCamera', 4);
    expect(estimateBuild(c, priced).customQuote).toBe(false); // 16 = limit
    c = setQty(c, 'floodlightCamera', 1);
    expect(estimateBuild(c, priced).customQuote).toBe(true);
    expect(estimateBuild(c, unpriced).customQuote).toBe(false); // no limit configured
  });
  it('suggests counts from the home size without touching other items', () => {
    const c = applyHomeSize(setQty(newConfig(null), 'alarmKit', 1), 'detached');
    expect(c.qty).toMatchObject({ outdoorCamera: 4, indoorCamera: 1, doorbell: 1, alarmKit: 1 });
    expect(applyHomeSize(c, 'condo').qty.outdoorCamera).toBe(0);
  });
});

describe('package discount', () => {
  const withDiscount = (appliesTo: 'supply' | 'any'): EstimateOptions => ({ ...priced, packageDiscount: { amountOff: 50, appliesTo } });
  it('applies while the package is intact', () => {
    const c = setQty(newConfig('driveway', 'supply'), 'indoorCamera', 1);
    expect(estimateBuild(c, withDiscount('supply')).discount).toBe(50);
  });
  it('stops applying when a package item is removed', () =>
    expect(estimateBuild(setQty(newConfig('driveway', 'supply'), 'outdoorCamera', 1), withDiscount('any')).discount).toBe(0));
  it('respects "supply only"', () => {
    expect(estimateBuild(newConfig('driveway', 'own'), withDiscount('supply')).discount).toBe(0);
    expect(estimateBuild(newConfig('driveway', 'own'), withDiscount('any')).discount).toBe(50);
  });
  it('never applies to "build your own"', () =>
    expect(estimateBuild(setQty(newConfig('custom'), 'outdoorCamera', 3), withDiscount('any')).discount).toBe(0));
});

describe('passing a configuration to the estimate form', () => {
  it('round-trips through the URL', () => {
    let c = newConfig('driveway', 'mix');
    c = { ...c, supply: { ...c.supply, doorbell: false }, brand: 'Ring' };
    const back = decodeBuild(encodeBuild(c))!;
    expect(back.packageId).toBe('driveway');
    expect(back.mode).toBe('mix');
    expect(back.qty).toEqual(c.qty);
    expect(back.supply.doorbell).toBe(false);
    expect(back.supply.outdoorCamera).toBe(true);
    expect(back.brand).toBe('Ring');
  });
  it('contains only counts, package, mode and brand', () => {
    const keys = [...new URLSearchParams(encodeBuild({ ...newConfig('whole-home'), brand: 'Arlo' })).keys()];
    expect(keys.sort()).toEqual(['brand', 'items', 'mode', 'pkg']);
  });
  it('rejects malformed input', () => {
    expect(decodeBuild('mode=nope')).toBeNull();
    expect(decodeBuild('mode=own&pkg=mansion')).toBeNull();
    expect(decodeBuild('mode=own&items=zz3')).toBeNull();
    expect(decodeBuild('mode=own&items=oc<script>')).toBeNull();
    expect(decodeBuild('mode=own&brand=NotABrand')).toBeNull();
  });
  it('clamps decoded quantities', () => expect(decodeBuild('mode=own&items=db999')!.qty.doorbell).toBe(4));
  it('summarises the configuration and the price shown', () => {
    const c = newConfig('driveway', 'supply');
    const text = summarizeBuild(c, estimateBuild(c, priced), true);
    expect(text).toContain('Starting point: Driveway Protection');
    expect(text).toContain('- 2 × Outdoor camera (we supply)');
    expect(text).toContain('Estimate shown to the customer: $648 plus HST (labour $328, equipment $320)');
  });
  it('says "custom quote" instead of a price for large systems', () => {
    const c = setQty(newConfig(null, 'own'), 'outdoorCamera', 20);
    expect(summarizeBuild(c, estimateBuild(c, priced), true)).toContain('custom quote');
  });
  it('shows no price at all while prices are switched off', () => {
    const c = newConfig('driveway', 'supply');
    const text = summarizeBuild(c, estimateBuild(c, priced), false);
    expect(text).not.toMatch(/\$/);
    expect(text).toContain('Customer wants to discuss this system');
  });
});
