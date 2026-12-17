/**
 * "Build your system" configurator: packages, quantities and the estimate maths.
 *
 * Pure functions only (no React, no browser APIs) so the page, the estimate
 * form, the server route and the unit tests all share one implementation.
 * Every price comes from src/config/pricing.ts.
 */
import {
  accessoryLabour as defaultAccessoryLabour,
  builderSettings,
  calculateLabour,
  equipment as defaultEquipment,
  formatPrice,
  pricing,
  type EquipmentItem,
  type EquipmentKey,
  type LineItem,
} from '@/config/pricing';
import { brands, suppliedBrands } from '@/config/brands';

// ---------------------------------------------------------------------------
// Items
// ---------------------------------------------------------------------------

export const ITEM_KEYS: EquipmentKey[] = [
  'outdoorCamera',
  'indoorCamera',
  'floodlightCamera',
  'doorbell',
  'chime',
  'solarPanel',
  'storage',
  'alarmKit',
  'contactSensor',
  'motionSensor',
  'keypad',
];

export const CAMERA_KEYS: EquipmentKey[] = ['outdoorCamera', 'indoorCamera', 'floodlightCamera'];
const ALARM_EXTRAS: EquipmentKey[] = ['contactSensor', 'motionSensor', 'keypad'];

type ItemMeta = {
  /** Short code used in the estimate-form link. */
  code: string;
  /** Plural noun for button labels ("Add one outdoor camera"). */
  one: string;
  max: number;
  group: 'Cameras' | 'Doorbell' | 'Accessories' | 'Alarm';
  /** On/off instead of a stepper. */
  toggle?: boolean;
  hint?: string;
};

export const itemMeta: Record<EquipmentKey, ItemMeta> = {
  outdoorCamera: { code: 'oc', one: 'outdoor camera', max: 40, group: 'Cameras', hint: 'Driveway, yard, side and back doors.' },
  indoorCamera: { code: 'ic', one: 'indoor camera', max: 20, group: 'Cameras', hint: 'Entrances, hallways, pets.' },
  floodlightCamera: { code: 'fc', one: 'floodlight camera', max: 10, group: 'Cameras', hint: 'A camera with a bright light for dark corners.' },
  doorbell: { code: 'db', one: 'video doorbell', max: 4, group: 'Doorbell' },
  chime: { code: 'ch', one: 'doorbell chime', max: 4, group: 'Doorbell', hint: 'Plays the doorbell sound inside the house.' },
  solarPanel: { code: 'sp', one: 'solar panel', max: 20, group: 'Accessories', hint: 'Keeps a battery camera charged.' },
  storage: { code: 'st', one: 'storage device', max: 4, group: 'Accessories', hint: 'Records video at home instead of the cloud.' },
  alarmKit: { code: 'ak', one: 'alarm starter kit', max: 1, group: 'Alarm', toggle: true },
  contactSensor: { code: 'cs', one: 'extra contact sensor', max: 40, group: 'Alarm', hint: 'For each door or window beyond the starter kit.' },
  motionSensor: { code: 'ms', one: 'extra motion sensor', max: 20, group: 'Alarm' },
  keypad: { code: 'kp', one: 'extra keypad', max: 4, group: 'Alarm' },
};

export type Quantities = Record<EquipmentKey, number>;

export const emptyQuantities = (): Quantities => Object.fromEntries(ITEM_KEYS.map((k) => [k, 0])) as Quantities;

export const clampQty = (key: EquipmentKey, n: unknown) => {
  const v = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(v)) return 0;
  return Math.min(itemMeta[key].max, Math.max(0, Math.floor(v)));
};

// ---------------------------------------------------------------------------
// Packages and home sizes (starting points, not fixed bundles)
// ---------------------------------------------------------------------------

export type PackageId = 'doorbell' | 'driveway' | 'whole-home' | 'custom';

export type Package = {
  id: PackageId;
  name: string;
  tagline: string;
  items: Partial<Quantities>;
  /** Shown as optional on the card; not part of the "from" price. */
  optional?: Partial<Quantities>;
  note?: string;
};

export const packages: Package[] = [
  {
    id: 'doorbell',
    name: 'Doorbell Package',
    tagline: 'See who’s at the door and talk to them from your phone.',
    items: { doorbell: 1 },
    optional: { chime: 1 },
  },
  {
    id: 'driveway',
    name: 'Driveway Protection',
    tagline: 'Two outdoor cameras aimed at the driveway, plus a video doorbell. Built around car-theft concerns.',
    items: { outdoorCamera: 2, doorbell: 1 },
  },
  {
    id: 'whole-home',
    name: 'Whole Home',
    tagline: 'Four outdoor cameras, a video doorbell and an indoor camera.',
    items: { outdoorCamera: 4, doorbell: 1, indoorCamera: 1 },
    note: 'Bigger home? Add as many cameras as you need.',
  },
  {
    id: 'custom',
    name: 'Build your own',
    tagline: 'Start from nothing and pick exactly what you want.',
    items: {},
  },
];

export const getPackage = (id: string | null | undefined) => packages.find((p) => p.id === id);

export type HomeSizeId = 'condo' | 'townhouse' | 'detached' | 'large';

/** Suggested camera and doorbell counts. Only a starting point: the customer can change everything. */
export const homeSizes: { id: HomeSizeId; label: string; suggest: Partial<Quantities> }[] = [
  { id: 'condo', label: 'Condo or apartment', suggest: { outdoorCamera: 0, indoorCamera: 1, floodlightCamera: 0, doorbell: 1 } },
  { id: 'townhouse', label: 'Townhouse', suggest: { outdoorCamera: 2, indoorCamera: 1, floodlightCamera: 0, doorbell: 1 } },
  { id: 'detached', label: 'Detached house', suggest: { outdoorCamera: 4, indoorCamera: 1, floodlightCamera: 0, doorbell: 1 } },
  { id: 'large', label: 'Large detached / 2+ storeys', suggest: { outdoorCamera: 6, indoorCamera: 2, floodlightCamera: 0, doorbell: 1 } },
];

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

export type Mode = 'own' | 'supply' | 'mix';

export const modes: { value: Mode; label: string; short: string }[] = [
  { value: 'own', label: 'I already have my equipment', short: 'Customer already has the equipment' },
  { value: 'supply', label: 'Supply it for me', short: 'We supply the equipment' },
  { value: 'mix', label: 'A mix of both', short: 'A mix: some owned, some supplied' },
];

export type BuildConfig = {
  packageId: PackageId | null;
  mode: Mode;
  qty: Quantities;
  /** Per item, in "mix" mode only: true = we supply it, false = the customer has it. */
  supply: Record<EquipmentKey, boolean>;
  /** Preferred brand name, or '' for no preference. */
  brand: string;
};

const allSupplied = () => Object.fromEntries(ITEM_KEYS.map((k) => [k, true])) as Record<EquipmentKey, boolean>;

export function newConfig(packageId: PackageId | null = null, mode: Mode = 'supply'): BuildConfig {
  const qty = emptyQuantities();
  const pkg = getPackage(packageId);
  if (pkg) for (const [k, n] of Object.entries(pkg.items)) qty[k as EquipmentKey] = clampQty(k as EquipmentKey, n);
  return { packageId: pkg ? pkg.id : null, mode, qty, supply: allSupplied(), brand: '' };
}

export function setQty(cfg: BuildConfig, key: EquipmentKey, n: number): BuildConfig {
  return { ...cfg, qty: { ...cfg.qty, [key]: clampQty(key, n) } };
}

export function applyHomeSize(cfg: BuildConfig, size: HomeSizeId): BuildConfig {
  const s = homeSizes.find((h) => h.id === size);
  if (!s) return cfg;
  let next = cfg;
  for (const [k, n] of Object.entries(s.suggest)) next = setQty(next, k as EquipmentKey, n);
  return next;
}

export const isSupplied = (cfg: BuildConfig, key: EquipmentKey) => cfg.mode === 'supply' || (cfg.mode === 'mix' && cfg.supply[key]);

/** Quantity that counts: alarm extras only count with an alarm starter kit. */
export const effectiveQty = (cfg: BuildConfig, key: EquipmentKey) =>
  ALARM_EXTRAS.includes(key) && cfg.qty.alarmKit < 1 ? 0 : cfg.qty[key];

export const cameraCount = (cfg: BuildConfig) => CAMERA_KEYS.reduce((s, k) => s + cfg.qty[k], 0);

/** Brands offered in the brand picker for the current mode. */
export function brandChoices(mode: Mode): string[] {
  const all = brands.map((b) => b.name);
  const supplied = suppliedBrands.filter((b) => all.includes(b));
  if (mode === 'supply') return supplied;
  if (mode === 'own') return all;
  return all; // mix: some items are owned, so any brand we install
}

// ---------------------------------------------------------------------------
// Estimate
// ---------------------------------------------------------------------------

export type EstimateOptions = {
  /** false = no prices anywhere in the builder, packages or the request summary. */
  showPrices: boolean;
  equipment: Record<EquipmentKey, EquipmentItem>;
  accessoryLabour: Record<'chime' | 'solarPanel' | 'storage', number | null>;
  maxCameras: number | null;
  packageDiscount: { amountOff: number; appliesTo: 'supply' | 'any' } | null;
};

export const defaultEstimateOptions = (): EstimateOptions => ({
  showPrices: builderSettings.showPrices,
  equipment: defaultEquipment,
  accessoryLabour: defaultAccessoryLabour,
  maxCameras: builderSettings.maxCameras,
  packageDiscount: builderSettings.packageDiscount,
});

export type BuildLine = { key: EquipmentKey; label: string; quantity: number; supplied: boolean };

export type BuildEstimate = {
  lines: BuildLine[];
  labourItems: LineItem[];
  equipmentItems: LineItem[];
  labourTotal: number;
  equipmentTotal: number;
  discount: number;
  total: number;
  /** Things in the configuration that have no online price yet (confirmed in the written quote). */
  pending: string[];
  cameras: number;
  /** Too many cameras for an online price. */
  customQuote: boolean;
  empty: boolean;
};

export function estimateBuild(cfg: BuildConfig, opts: EstimateOptions = defaultEstimateOptions()): BuildEstimate {
  const q = (k: EquipmentKey) => effectiveQty(cfg, k);
  const cameras = cameraCount(cfg);
  const doorbells = q('doorbell');
  const alarm = q('alarmKit') > 0;

  const lines: BuildLine[] = ITEM_KEYS.filter((k) => q(k) > 0).map((k) => ({
    key: k,
    label: opts.equipment[k].label,
    quantity: q(k),
    supplied: isSupplied(cfg, k),
  }));

  // Labour: the same whether the customer has the equipment or we supply it.
  const base = calculateLabour({
    cameras,
    doorbell: doorbells > 0,
    alarmStarter: alarm,
    extraContactSensors: q('contactSensor'),
    extraMotionSensors: q('motionSensor'),
    extraKeypads: q('keypad'),
  });
  const labourItems = [...base.items];
  const pending: string[] = [];
  if (doorbells > 1) {
    const n = doorbells - 1;
    labourItems.push({ label: 'Additional doorbell (same visit)', quantity: n, unit: pricing.doorbell.addOn, total: n * pricing.doorbell.addOn });
  }
  for (const k of ['chime', 'solarPanel', 'storage'] as const) {
    const n = q(k);
    if (n === 0) continue;
    const unit = opts.accessoryLabour[k];
    if (unit === null) pending.push(`Installing ${opts.equipment[k].label.toLowerCase()}`);
    else labourItems.push({ label: `${opts.equipment[k].label} installation`, quantity: n, unit, total: n * unit });
  }

  // Equipment: only for items we supply.
  const equipmentItems: LineItem[] = [];
  for (const l of lines) {
    if (!l.supplied) continue;
    const unit = opts.equipment[l.key].price;
    if (unit === null) pending.push(l.label);
    else equipmentItems.push({ label: l.label, quantity: l.quantity, unit, total: l.quantity * unit });
  }

  const labourTotal = labourItems.reduce((s, i) => s + i.total, 0);
  const equipmentTotal = equipmentItems.reduce((s, i) => s + i.total, 0);
  const discount = packageDiscountFor(cfg, opts);
  const customQuote = opts.maxCameras !== null && cameras > opts.maxCameras;

  return {
    lines,
    labourItems,
    equipmentItems,
    labourTotal,
    equipmentTotal,
    discount,
    total: Math.max(0, labourTotal + equipmentTotal - discount),
    pending,
    cameras,
    customQuote,
    empty: lines.length === 0,
  };
}

/** The package discount applies while the configuration still contains everything in the chosen package. */
function packageDiscountFor(cfg: BuildConfig, opts: EstimateOptions): number {
  const d = opts.packageDiscount;
  const pkg = getPackage(cfg.packageId);
  if (!d || !pkg || pkg.id === 'custom') return 0;
  const keys = Object.keys(pkg.items) as EquipmentKey[];
  if (keys.length === 0) return 0;
  if (!keys.every((k) => effectiveQty(cfg, k) >= (pkg.items[k] ?? 0))) return 0;
  if (d.appliesTo === 'supply' && !keys.every((k) => isSupplied(cfg, k))) return 0;
  return d.amountOff;
}

/** "From" prices for a package card: installation only, and with us supplying the equipment. */
export function packageFromPrices(id: PackageId, opts: EstimateOptions = defaultEstimateOptions()) {
  const own = estimateBuild(newConfig(id, 'own'), opts);
  const supply = estimateBuild(newConfig(id, 'supply'), opts);
  return {
    own: own.empty ? null : own.total,
    /** null when any equipment in the package has no price yet. */
    supply: supply.empty || supply.pending.length > 0 ? null : supply.total,
  };
}

// ---------------------------------------------------------------------------
// Passing a configuration to the estimate form.
// Only item counts, the package id, the equipment mode and the preferred brand:
// never anything personal.
// ---------------------------------------------------------------------------

const MODE_CODES: Record<Mode, string> = { own: 'own', supply: 'supply', mix: 'mix' };

export function encodeBuild(cfg: BuildConfig): string {
  const parts = ITEM_KEYS.filter((k) => effectiveQty(cfg, k) > 0).map(
    (k) => `${itemMeta[k].code}${effectiveQty(cfg, k)}${cfg.mode === 'mix' ? (cfg.supply[k] ? 's' : 'o') : ''}`,
  );
  const p = new URLSearchParams();
  if (cfg.packageId) p.set('pkg', cfg.packageId);
  p.set('mode', MODE_CODES[cfg.mode]);
  if (parts.length) p.set('items', parts.join('-'));
  if (cfg.brand) p.set('brand', cfg.brand);
  return p.toString();
}

const byCode = Object.fromEntries(ITEM_KEYS.map((k) => [itemMeta[k].code, k])) as Record<string, EquipmentKey>;

/** Reads a configuration back. Returns null for anything malformed. */
export function decodeBuild(input: string | URLSearchParams): BuildConfig | null {
  const p = typeof input === 'string' ? new URLSearchParams(input) : input;
  const mode = p.get('mode');
  if (mode !== 'own' && mode !== 'supply' && mode !== 'mix') return null;
  const pkgRaw = p.get('pkg');
  const pkg = pkgRaw ? getPackage(pkgRaw) : undefined;
  if (pkgRaw && !pkg) return null;
  const cfg = newConfig(null, mode);
  cfg.packageId = pkg ? pkg.id : null;
  const items = p.get('items') ?? '';
  if (items.length > 200) return null;
  if (items) {
    for (const part of items.split('-')) {
      const m = /^([a-z]{2})(\d{1,3})([so]?)$/.exec(part);
      if (!m || !byCode[m[1]]) return null;
      const key = byCode[m[1]];
      cfg.qty[key] = clampQty(key, Number(m[2]));
      if (mode === 'mix') cfg.supply[key] = m[3] !== 'o';
    }
  }
  const brand = p.get('brand') ?? '';
  if (brand && !brands.some((b) => b.name === brand)) return null;
  cfg.brand = brand;
  return cfg;
}

/** Readable summary for the estimate email and the visitor's copy of their request. */
export function summarizeBuild(
  cfg: BuildConfig,
  est: BuildEstimate = estimateBuild(cfg),
  showPrices: boolean = builderSettings.showPrices,
): string {
  const pkg = getPackage(cfg.packageId);
  const ownership = (l: BuildLine) => (l.supplied ? 'we supply' : 'customer has it');
  const out = [
    'SYSTEM FROM THE ONLINE BUILDER',
    `Starting point: ${pkg ? pkg.name : 'Build your own'}`,
    `Equipment: ${modes.find((m) => m.value === cfg.mode)!.short}`,
    ...(est.empty ? ['Items: none selected'] : est.lines.map((l) => `- ${l.quantity} × ${l.label} (${ownership(l)})`)),
    ...(cfg.brand ? [`Preferred brand: ${cfg.brand}`] : []),
  ];
  if (!showPrices) {
    out.push(est.cameras > 0 || !est.empty ? 'Price: not shown online. Customer wants to discuss this system.' : '');
  } else if (est.customQuote) {
    out.push(`Estimate shown: none. Large system (${est.cameras} cameras): custom quote.`);
  } else if (!est.empty) {
    out.push(
      `Estimate shown to the customer: ${formatPrice(est.total)} plus HST` +
        ` (labour ${formatPrice(est.labourTotal)}, equipment ${formatPrice(est.equipmentTotal)}` +
        `${est.discount ? `, package discount −${formatPrice(est.discount)}` : ''})`,
    );
    if (est.pending.length) out.push(`Not priced online (confirm in the quote): ${est.pending.join('; ')}`);
  }
  return out.filter(Boolean).join('\n');
}
