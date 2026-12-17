import { z } from 'zod';
import { areaOptions, options } from './estimateOptions';
import { decodeBuild } from './builder';
import { isPhone, quoteSummary, type QuoteAnswers } from './contact';

export { isPhone } from './contact';
export { OTHER_AREA, areaOptions, options, labelFor } from './estimateOptions';

const vals = <T extends readonly { value: string }[]>(o: T) => o.map((x) => x.value) as [string, ...string[]];
const clean = (max: number) =>
  z
    .string()
    .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim())
    .pipe(z.string().max(max));

const yesNo = (message: string) => z.enum(['yes', 'no'], { message });
const count = z
  .string()
  .optional()
  .default('')
  .transform((v) => v.trim())
  .refine((v) => v === '' || /^\d{1,3}$/.test(v), 'Please enter a number.');

export const estimateSchema = z
  .object({
    name: clean(100).pipe(z.string().min(2, 'Please enter your name.')),
    phone: clean(30).refine(isPhone, 'Please enter a 10-digit phone number.'),
    sensors: yesNo('Please answer yes or no.'),
    doors: count,
    windows: count,
    cameras: yesNo('Please answer yes or no.'),
    cameraCount: count,
    alarmSystem: yesNo('Please answer yes or no.'),
    equipment: z.enum(vals(options.ownsEquipment), { message: 'Please tell us if you already have the equipment.' }),
    build: z
      .string()
      .max(400)
      .optional()
      .default('')
      .refine((v) => v === '' || decodeBuild(v) !== null, 'The system configuration could not be read. Please rebuild it.'),
    area: z.enum(['', ...vals(areaOptions())] as [string, ...string[]]).optional().default(''),
  })
  .superRefine((d, ctx) => {
    if (d.sensors === 'yes') {
      if (d.doors === '') ctx.addIssue({ code: 'custom', path: ['doors'], message: 'How many doors? Enter 0 if none.' });
      if (d.windows === '') ctx.addIssue({ code: 'custom', path: ['windows'], message: 'How many windows? Enter 0 if none.' });
      if (d.doors !== '' && d.windows !== '' && Number(d.doors) + Number(d.windows) < 1)
        ctx.addIssue({ code: 'custom', path: ['doors'], message: 'Please enter at least one door or window.' });
    }
    if (d.cameras === 'yes' && !(Number(d.cameraCount) >= 1))
      ctx.addIssue({ code: 'custom', path: ['cameraCount'], message: 'How many cameras?' });
  })
  .transform((d) => ({
    ...d,
    doors: d.sensors === 'yes' ? d.doors : '',
    windows: d.sensors === 'yes' ? d.windows : '',
    cameraCount: d.cameras === 'yes' ? d.cameraCount : '',
  }));

export type EstimateInput = z.infer<typeof estimateSchema>;

/** Converts a urlencoded / multipart form submission into the schema's shape. */
export function formDataToInput(fd: FormData): Record<string, unknown> {
  const get = (k: string) => {
    const v = fd.get(k);
    return typeof v === 'string' ? v : undefined;
  };
  return {
    name: get('name') ?? '',
    phone: get('phone') ?? '',
    sensors: get('sensors') ?? '',
    doors: get('doors') ?? '',
    windows: get('windows') ?? '',
    cameras: get('cameras') ?? '',
    cameraCount: get('cameraCount') ?? '',
    alarmSystem: get('alarmSystem') ?? '',
    equipment: get('equipment') ?? '',
    build: get('build') ?? '',
    area: get('area') ?? '',
  };
}

/** Notification email text for a validated request. */
export const summarize = (d: QuoteAnswers) =>
  quoteSummary(d, d.area ? areaOptions().find((a) => a.value === d.area)?.label : undefined);
