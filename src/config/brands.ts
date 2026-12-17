/**
 * BRANDS shown in the rotating "Brands we install" strip on the homepage.
 *
 * Only list brands you actually install and set up. Showing a name here does
 * NOT claim a partnership, dealer status or endorsement, and the page says so.
 * Never add words like "authorised", "certified" or "partner" unless you hold
 * that status in writing.
 *
 * Set `showBrands` to false to hide the strip entirely.
 */
export const showBrands = true;

export const brands: { name: string; types: string }[] = [
  { name: 'Ring', types: 'Doorbells · cameras · alarm' },
  { name: 'Google Nest', types: 'Doorbells · cameras' },
  { name: 'Arlo', types: 'Cameras · doorbells' },
  { name: 'eufy', types: 'Cameras · doorbells' },
  { name: 'Reolink', types: 'Cameras' },
  { name: 'Blink', types: 'Cameras · doorbells' },
  { name: 'Lorex', types: 'Cameras · doorbells' },
  { name: 'Swann', types: 'Cameras' },
  { name: 'TP-Link Tapo', types: 'Cameras · doorbells' },
  { name: 'Wyze', types: 'Cameras' },
  { name: 'Ajax', types: 'Wireless alarms' },
  { name: 'Hikvision', types: 'Cameras · recorders' },
  { name: 'EYEONET', types: 'Cameras · recorders' },
  { name: 'Axis Communications', types: 'Cameras' },
  { name: 'Dahua Technology', types: 'Cameras · recorders' },
  { name: 'VIVOTEK', types: 'Cameras' },
  { name: 'Bosch', types: 'Cameras · alarms' },
];

/**
 * Brands we SUPPLY (stock and sell). Each name must also appear in `brands`
 * above. Only list brands you actually sell: the site offers to supply them,
 * and each one gets its own installation page.
 */
export const suppliedBrands: string[] = [];

export const brandSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
