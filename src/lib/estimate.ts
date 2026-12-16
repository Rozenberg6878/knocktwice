import { z } from 'zod';
import { areaOptions, options } from './estimateOptions';
import { contactKind } from './contact';

export { contactKind } from './contact';

export { OTHER_AREA, areaOptions, options, labelFor, summarize } from './estimateOptions';

const vals = <T extends readonly { value: string }[]>(o: T) => o.map((x) => x.value) as [string, ...string[]];
const clean = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim())
    .pipe(z.string().max(max));

export const estimateSchema = z.object({
  name: clean(100).pipe(z.string().min(2, 'Please enter your name.')),
  contact: clean(254).refine((v) => contactKind(v) !== null, 'Please enter a phone number or an email address.'),
  services: z.array(z.enum(vals(options.services))).max(10).optional().default([]),
  area: z.enum(['', ...vals(areaOptions())] as [string, ...string[]]).optional().default(''),
  details: clean(2000).optional().default(''),
});

export type EstimateInput = z.infer<typeof estimateSchema>;

/** Converts a urlencoded / multipart form submission into the schema's shape. */
export function formDataToInput(fd: FormData): Record<string, unknown> {
  const get = (k: string) => {
    const v = fd.get(k);
    return typeof v === 'string' ? v : undefined;
  };
  return {
    name: get('name') ?? '',
    contact: get('contact') ?? '',
    services: fd.getAll('services').filter((v): v is string => typeof v === 'string'),
    area: get('area') ?? '',
    details: get('details') ?? '',
  };
}
