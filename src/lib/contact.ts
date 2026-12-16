/** True for a phone number with at least 10 digits, e.g. "416 555 0123" or "+1 (416) 555-0123". */
export const isPhone = (v: string) => {
  const s = v.trim();
  return /^[+()\-.\s\d]{7,30}$/.test(s) && s.replace(/\D/g, '').length >= 10;
};

export type QuoteAnswers = {
  name: string;
  phone: string;
  sensors: string; // 'yes' | 'no'
  doors?: string;
  windows?: string;
  cameras: string; // 'yes' | 'no'
  cameraCount?: string;
  alarmSystem: string; // 'yes' | 'no'
  area?: string;
};

const yn = (v: string) => (v === 'yes' ? 'Yes' : v === 'no' ? 'No' : '—');

/** Plain-text summary of a quote request (notification email, and for the visitor to copy if sending fails). */
export function quoteSummary(d: QuoteAnswers, areaLabel?: string): string {
  return [
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    `Door/window sensors: ${yn(d.sensors)}${d.sensors === 'yes' ? ` (${d.doors || 0} doors, ${d.windows || 0} windows)` : ''}`,
    `Cameras: ${yn(d.cameras)}${d.cameras === 'yes' ? ` (${d.cameraCount} cameras)` : ''}`,
    `In-house alarm system (arm/lock the house): ${yn(d.alarmSystem)}`,
    ...(areaLabel ? [`Area: ${areaLabel}`] : []),
  ].join('\n');
}
