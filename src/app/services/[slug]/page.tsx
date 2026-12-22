import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import { serviceSchema, offersFor, faqSchema, type TopicKey } from '@/lib/schema';
import { enabledServices, getService, serviceHref } from '@/config/services';
import { publishedLocations, locationHref } from '@/config/locations';
import { serviceContent } from '@/content/services';
import { articles } from '@/content/articles';
import { Breadcrumbs, ButtonLink, CheckList, DashList, Eyebrow, FaqList, JsonLd, SectionHeader, Arrow } from '@/components/ui';
import { ServiceIllustration } from '@/components/illustrations';
import { HomeModel3D } from '@/components/HomeModel3D';
import type { Framing, ModelQty } from '@/components/three/homeModel';
import { CtaBand, PriceTable } from '@/components/sections';
import { BringOrSupply } from '@/components/BringOrSupply';

/** Services that show the "bring your own, or we supply" section and the packages. */
const PACKAGE_SERVICES = ['security-camera-installation', 'video-doorbell-installation', 'customer-owned-equipment-installation'];

const serviceTopics: Record<string, TopicKey[]> = {
  'security-camera-installation': ['securityCamera', 'homeSecurity', 'wifi'],
  'wireless-alarm-installation': ['securityAlarm', 'motionDetector', 'homeSecurity'],
  'video-doorbell-installation': ['videoDoorbell', 'homeSecurity', 'wifi'],
  'customer-owned-equipment-installation': ['securityCamera', 'videoDoorbell', 'securityAlarm'],
  'troubleshooting-and-support': ['securityCamera', 'wifi'],
};

export const dynamicParams = false;
export function generateStaticParams() {
  return enabledServices().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  const c = serviceContent[s.slug];
  return pageMetadata({ title: c.metaTitle, description: c.metaDescription, path: serviceHref(s.slug) });
}

/** Services that show the 3D home in their header, and what's on it. */
const model3d: Partial<Record<string, { qty: ModelQty; framing: Framing; label: string }>> = {
  camera: { qty: { outdoorCamera: 4, floodlightCamera: 1 }, framing: 'house', label: '3D model of a house with outdoor cameras at its corners and the area each one covers' },
  doorbell: { qty: { doorbell: 1 }, framing: 'door', label: '3D model of a front door with a video doorbell beside it' },
  alarm: { qty: { alarmKit: 1, contactSensor: 4 }, framing: 'house', label: '3D model of a house with alarm sensors on its windows and a ring of light around the property' },
};

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const c = serviceContent[s.slug];
  const related = c.related.map((r) => getService(r)).filter(Boolean);
  const guides = articles.filter((a) => a.related.includes(s.slug)).slice(0, 3);
  const areas = publishedLocations();
  const formValue = s.formValue;

  return (
    <>
      <JsonLd data={serviceSchema({ name: s.name, description: c.metaDescription, path: serviceHref(s.slug), offers: offersFor(c.priceKeys), about: serviceTopics[s.slug] })} />
      <JsonLd data={faqSchema(c.faqs)} />
      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16 lg:pb-20">
          <Breadcrumbs items={[{ name: 'Services', path: '/services' }, { name: s.navLabel, path: serviceHref(s.slug) }]} />
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <Eyebrow>{c.eyebrow}</Eyebrow>
              <h1 className="mt-5 text-[2.6rem] leading-[1.05] sm:text-[3.4rem]">{c.h1}</h1>
              <p className="mt-6 max-w-2xl text-[1.18rem] text-muted">{c.lead}</p>
              <div className="mt-8 flex flex-col gap-3 xs:flex-row">
                <ButtonLink href={`/request-an-estimate?service=${formValue}`}>Request an estimate</ButtonLink>
                <ButtonLink href="#whats-included" variant="secondary">
                  What’s included
                </ButtonLink>
              </div>
            </div>
            {model3d[c.illustration] ? (
              <div className="on-dark aspect-[5/4] bg-ink text-ivory">
                <HomeModel3D
                  qty={model3d[c.illustration]!.qty}
                  framing={model3d[c.illustration]!.framing}
                  className="h-full w-full"
                  label={model3d[c.illustration]!.label}
                  fallback={<ServiceIllustration name={c.illustration} className="h-auto w-full max-w-[20rem]" />}
                />
              </div>
            ) : (
              <div className="on-dark flex aspect-[5/4] items-center justify-center bg-ink p-10 text-ivory">
                <ServiceIllustration name={c.illustration} className="h-auto w-full max-w-[20rem]" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="whats-included">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeader id="whats-included" eyebrow="Included" title="What you get" />
            <CheckList className="mt-8" items={c.includes} />
          </div>
          <div>
            <h2 className="text-[1.6rem]">A good fit if…</h2>
            <DashList className="mt-6" items={c.whoFor} />
            <h2 className="mt-12 text-[1.6rem]">Not included</h2>
            <DashList className="mt-6 text-muted" items={c.notIncluded} />
          </div>
        </div>
      </section>

      <section className="on-dark bg-ink py-20 text-ivory" aria-labelledby="svc-steps">
        <div className="wrap">
          <SectionHeader id="svc-steps" eyebrow="How the visit works" title={`${s.navLabel}, step by step`} />
          <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {c.process.map((p, i) => (
              <li key={p.title} className="border-t border-line-dark pt-6">
                <span className="font-serif text-[2.4rem] leading-none text-brass-light" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-sans text-[1.12rem] font-bold tracking-normal">{p.title}</h3>
                <p className="mt-2 text-muted-dark">{p.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {PACKAGE_SERVICES.includes(s.slug) && <BringOrSupply id="svc-packages" />}

      <section className={`py-20 ${PACKAGE_SERVICES.includes(s.slug) ? 'border-t border-line' : ''}`} aria-labelledby="good-to-know">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
          <SectionHeader id="good-to-know" eyebrow="Good to know" title="Honest details before you decide" />
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {c.goodToKnow.map((g) => (
              <div key={g.title} className="border-t-2 border-ink py-6">
                <dt className="font-serif text-[1.45rem]">{g.title}</dt>
                <dd className="mt-2 text-muted">{g.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-20" aria-labelledby="svc-pricing">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
          <div>
            <SectionHeader id="svc-pricing" eyebrow="Pricing" title="What it costs" />
            <Link href="/pricing" className="link mt-6 inline-block font-bold">
              Full pricing, assumptions and exclusions
            </Link>
          </div>
          <PriceTable keys={c.priceKeys} />
        </div>
      </section>

      <section className="py-20" aria-labelledby="svc-faq">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
          <SectionHeader id="svc-faq" eyebrow="FAQ" title="Common questions" />
          <FaqList items={c.faqs} />
        </div>
      </section>

      <section className="border-t border-line py-20" aria-labelledby="svc-related">
        <div className="wrap grid gap-12 md:grid-cols-3">
          <div>
            <h2 id="svc-related" className="text-[1.5rem]">
              Related services
            </h2>
            <ul className="mt-5 space-y-3">
              {s.slug === 'security-camera-installation' && (
                <li>
                  <Link href="/driveway-camera-installation" className="group inline-flex items-center gap-2 font-bold hover:text-brass-deep">
                    Driveway cameras for car theft concerns <Arrow className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              )}
              {related.map((r) => (
                <li key={r!.slug}>
                  <Link href={serviceHref(r!.slug)} className="group inline-flex items-center gap-2 font-bold hover:text-brass-deep">
                    {r!.name} <Arrow className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/build-your-system" className="group inline-flex items-center gap-2 font-bold hover:text-brass-deep">
                  Packages and build your system <Arrow className="transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            </ul>
          </div>
          {guides.length > 0 && (
            <div>
              <h2 className="text-[1.5rem]">Helpful guides</h2>
              <ul className="mt-5 space-y-3">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/resources/${g.slug}`} className="link">
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h2 className="text-[1.5rem]">Where we offer it</h2>
            <p className="mt-5 text-[0.98rem] leading-relaxed">
              {areas.slice(0, 14).map((a, i) => (
                <span key={a.slug}>
                  <Link href={locationHref(a.slug)} className="link">
                    {a.name}
                  </Link>
                  {i < 13 ? ', ' : ' '}
                </span>
              ))}
              and{' '}
              <Link href="/service-areas" className="link font-bold">
                more areas
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
