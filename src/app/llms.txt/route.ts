import { business } from '@/config/business';
import { publishedLocations, locationHref } from '@/config/locations';
import { enabledServices, serviceHref } from '@/config/services';
import { formatPrice, pricing } from '@/config/pricing';
import { articles } from '@/content/articles';
import { brandPages, brandPageHref } from '@/content/brandPages';
import { absoluteUrl } from '@/lib/seo';

/**
 * /llms.txt: a plain-language summary of the business for AI assistants and
 * answer engines (https://llmstxt.org). Built from the same config as the site,
 * so prices, services and areas never drift.
 */
export const dynamic = 'force-static';

export function GET() {
  const p = pricing;
  const link = (name: string, path: string, note?: string) => `- [${name}](${absoluteUrl(path)})${note ? `: ${note}` : ''}`;
  const lines = [
    `# ${business.name}`,
    '',
    `> ${business.name} installs home security cameras, video doorbells and wireless alarm systems for homeowners in Toronto and the Greater Toronto Area (Ontario, Canada). It installs equipment the homeowner already owns (such as Ring, Google Nest, Reolink, eufy, Arlo and Lorex) or supplies it, sets up the apps, and troubleshoots existing systems. Alarm systems are self-monitored.`,
    '',
    '## Key facts',
    `- Phone and text: ${business.phone?.display ?? 'see website'}`,
    `- Email: ${business.email}`,
    `- Website: ${business.url}`,
    '- Service-area business: works at customers’ homes; no public storefront.',
    `- Service area: ${publishedLocations().map((l) => l.name).join(', ')}.`,
    ...(business.googleBusinessProfileUrl ? [`- Google Business Profile: ${business.googleBusinessProfileUrl}`] : []),
    ...(p.published
      ? [
          `- Labour prices (CAD, ${p.taxNote}, equipment extra): first camera ${formatPrice(p.cameras.first)}, each additional camera ${formatPrice(p.cameras.additional)}, video doorbell ${formatPrice(p.doorbell.standalone)} (${formatPrice(p.doorbell.addOn)} when added to another installation), starter wireless alarm ${formatPrice(p.alarm.starter)}, troubleshooting visit ${formatPrice(p.troubleshooting.firstHour)} including the first hour.`,
        ]
      : []),
    '- Every job: written estimate before work starts, every device tested, walkthrough before leaving.',
    '',
    '## Services',
    ...enabledServices().map((s) => link(s.name, serviceHref(s.slug), s.short)),
    link('Driveway camera installation', '/driveway-camera-installation', 'cameras aimed at driveways and parked cars'),
    link('Build your system', '/build-your-system', 'choose cameras, doorbells and sensors and see the price'),
    link('Pricing', '/pricing'),
    '',
    '## Brands installed',
    ...brandPages.map((b) => link(`${b.brand} installation`, brandPageHref(b.slug))),
    '',
    '## Guides',
    ...articles.map((a) => link(a.title, `/resources/${a.slug}`, a.summary)),
    '',
    '## Service areas',
    ...publishedLocations().map((l) => link(`Home security installation in ${l.name}`, locationHref(l.slug))),
    '',
    '## Optional',
    link('Frequently asked questions', '/faq'),
    link('About', '/about'),
    link('Request an estimate', '/request-an-estimate'),
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
