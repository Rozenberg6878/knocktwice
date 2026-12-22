import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import { serviceSchema, faqSchema } from '@/lib/schema';
import { activeLocations, areaMapPoints, getLocation, locationHref, locationMapUrl, nearbyLocations, regionDescriptions, torontoCommunities } from '@/config/locations';
import { enabledServices, serviceHref } from '@/config/services';
import { integrations } from '@/config/integrations';
import { locationFaqs, locationTitle, metaDescriptionFor, placeName, tagConsiderations } from '@/content/locationCopy';
import { Breadcrumbs, ButtonLink, Eyebrow, FaqList, JsonLd, SectionHeader, Arrow } from '@/components/ui';
import { CtaBand, ProcessSteps } from '@/components/sections';
import { LiveMap } from '@/components/LiveMap';
import { getArticle } from '@/content/articles';

/** Planning guides linked from every area page, so each city page joins the advice network. */
const areaGuides = ['how-many-security-cameras-does-a-house-need', 'security-camera-installation-cost-toronto', 'gta-home-security-checklist', 'battery-security-cameras-in-winter'];

export const dynamicParams = false;
export function generateStaticParams() {
  return activeLocations().map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = getLocation(slug);
  if (!l) return {};
  return pageMetadata({
    title: locationTitle(l),
    description: metaDescriptionFor(l),
    path: locationHref(l.slug),
    noindex: l.status !== 'published',
  });
}

export default async function LocationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const l = getLocation(slug);
  if (!l) notFound();
  const nearby = nearbyLocations(l, 6);
  const services = enabledServices();
  const considerations = l.tags.map((t) => tagConsiderations[t]);
  const mapCommunities = l.communities.filter((c) => c !== l.name);
  const ctaHref = `/request-an-estimate?area=${l.slug}`;

  return (
    <>
      {l.status === 'published' && (
        <JsonLd data={serviceSchema({ name: `Home security installation in ${l.name}`, description: metaDescriptionFor(l), path: locationHref(l.slug), place: l })} />
      )}
      {l.status === 'published' && <JsonLd data={faqSchema(locationFaqs(l))} />}

      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16 lg:pb-20">
          <Breadcrumbs items={[{ name: 'Service areas', path: '/service-areas' }, { name: l.name, path: locationHref(l.slug) }]} />
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.25fr_1fr]">
            <div>
              <Eyebrow>
                {l.region}
                {l.group === 'nearby' ? ' · outside the GTA' : ''}
              </Eyebrow>
              <h1 className="mt-5 text-[2.5rem] leading-[1.05] sm:text-[3.3rem]">
                Security cameras, alarms &amp; doorbells in {placeName(l)}
              </h1>
              <p className="mt-6 max-w-2xl text-[1.18rem] text-muted">{l.intro}</p>
              <div className="mt-8 flex flex-col gap-3 xs:flex-row">
                <ButtonLink href={ctaHref}>Request an estimate in {l.name}</ButtonLink>
                <ButtonLink href="#services-here" variant="secondary">
                  Services available
                </ButtonLink>
              </div>
            </div>
            <aside className="border-t-2 border-ink pt-6 lg:mt-2" aria-labelledby="about-area">
              <h2 id="about-area" className="font-sans text-[0.85rem] font-bold uppercase tracking-[0.16em] text-muted">
                About the area
              </h2>
              <p className="mt-3">{l.governance}</p>
              {l.communities.length > 0 && (
                <>
                  <h3 className="mt-6 font-sans text-[1rem] font-bold tracking-normal">Communities we cover include</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {l.communities.map((c) => (
                      <li key={c} className="border border-line bg-paper px-3 py-1 text-[0.95rem]">
                        {c}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <p className="mt-6 text-[0.95rem] text-muted">
                We come to your home by appointment — we don’t have an office or staff based in {l.name}. Appointment availability and any travel charge are confirmed with your quote.
              </p>
            </aside>
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="local">
        <div className="wrap grid gap-12 lg:grid-cols-[0.9fr_1.3fr]">
          <div>
            <SectionHeader id="local" eyebrow={`In ${l.name}`} title="Planning a system for your home" />
            <div className="prose-body mt-6 text-[1.05rem]">
              {l.local.map((p) => (
                <p key={p.slice(0, 24)}>{p}</p>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-sans text-[0.85rem] font-bold uppercase tracking-[0.16em] text-muted">Things to consider</h3>
            <dl className="mt-4">
              {considerations.map((c) => (
                <div key={c.title} className="border-t border-line py-5">
                  <dt className="font-serif text-[1.4rem]">{c.title}</dt>
                  <dd className="mt-2 text-muted">{c.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {l.slug === 'toronto' && (
        <section className="border-t border-line bg-paper py-20" aria-labelledby="toronto-communities">
          <div className="wrap">
            <SectionHeader
              id="toronto-communities"
              eyebrow="Across the city"
              title="North York, Scarborough, Etobicoke, East York and York"
              intro="These former municipalities have been part of the City of Toronto since 1998. We serve all of them, along with the old City of Toronto."
            />
            <div className="mt-10 grid gap-x-10 md:grid-cols-2">
              {torontoCommunities.map((c) => (
                <section key={c.id} id={c.id} aria-labelledby={`${c.id}-h`} className="scroll-mt-28 border-t-2 border-ink py-6">
                  <h3 id={`${c.id}-h`} className="text-[1.6rem]">
                    {c.name}
                  </h3>
                  <p className="mt-2 text-muted">{c.body}</p>
                  <Link href={`/request-an-estimate?area=toronto`} className="link mt-3 inline-block font-bold">
                    Request an estimate in {c.name}
                  </Link>
                </section>
              ))}
            </div>
          </div>
        </section>
      )}

      <section id="services-here" className="on-dark scroll-mt-24 bg-ink py-20 text-ivory" aria-labelledby="services-title">
        <div className="wrap">
          <SectionHeader id="services-title" eyebrow="Services" title={`What we install in ${placeName(l)}`} />
          <ul className="mt-10 border-b border-line-dark">
            {services.map((s) => (
              <li key={s.slug} className="border-t border-line-dark">
                <Link href={serviceHref(s.slug)} className="group grid gap-2 py-6 md:grid-cols-[1fr_1.4fr_auto] md:items-center md:gap-10">
                  <span className="font-serif text-[1.5rem] leading-tight group-hover:text-brass-light">{s.name}</span>
                  <span className="text-muted-dark">{s.short}</span>
                  <Arrow className="hidden transition-transform group-hover:translate-x-1 md:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20" aria-labelledby="process-here">
        <div className="wrap">
          <SectionHeader id="process-here" eyebrow="How it works" title="Our installation process" intro={`The same documented process for every home in ${l.name}: nothing is booked until you’ve accepted a written quote.`} />
          <div className="mt-10">
            <ProcessSteps />
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper py-20" aria-labelledby="map-title">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <div>
            <SectionHeader id="map-title" eyebrow="Map" title={`Map of our ${placeName(l)} service area`} />
            <p className="mt-5">
              Knock Twice Security Systems installs security cameras, wireless alarms and video doorbells at homes throughout the {l.officialName}
              {mapCommunities.length > 0 ? `, including ${mapCommunities.join(', ')}` : ''}. The map is live: drag it to move around, or zoom in to find your street.
            </p>
            <p className="mt-4 text-muted">{regionDescriptions[l.region]}</p>
            <h3 className="mt-8 font-sans text-[1rem] font-bold tracking-normal">Nearby areas we also serve</h3>
            <ul className="mt-3 space-y-1">
              {nearby.map((n) => (
                <li key={n.slug}>
                  <Link href={locationHref(n.slug)} className="link">
                    {n.name}
                  </Link>
                  <span className="text-[0.9rem] text-muted"> · {n.region}</span>
                </li>
              ))}
            </ul>
          </div>
          <LiveMap
            className="self-start"
            label={`Map of ${l.name}, Ontario and nearby areas we serve`}
            center={[l.lat, l.lng]}
            zoom={l.zoom}
            points={areaMapPoints(l.slug, nearby.map((n) => n.slug))}
            tileUrl={integrations.map.tileUrl}
            attribution={integrations.map.attribution}
            maxZoom={integrations.map.maxZoom}
            providerName={integrations.map.providerName}
            fallbackHref={locationMapUrl(l)}
          />
        </div>
      </section>

      <section className="border-b border-line py-16" aria-labelledby="guides-here">
        <div className="wrap grid gap-10 lg:grid-cols-[0.8fr_1.4fr]">
          <SectionHeader id="guides-here" eyebrow="Planning guides" title={`Before you book in ${l.name}`} />
          <ul className="grid gap-x-10 gap-y-4 sm:grid-cols-2">
            {areaGuides.map(getArticle).filter((a) => a !== undefined).map((a) => (
              <li key={a.slug} className="border-t border-line pt-4">
                <Link href={`/resources/${a.slug}`} className="group inline-flex items-start gap-2 font-bold hover:text-brass-deep">
                  {a.title} <Arrow className="mt-1.5 flex-none transition-transform group-hover:translate-x-1" />
                </Link>
                <p className="mt-1 text-[0.98rem] text-muted">{a.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-20" aria-labelledby="faq-here">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
          <SectionHeader id="faq-here" eyebrow="FAQ" title={`Common questions about service in ${l.name}`} />
          <FaqList items={locationFaqs(l)} />
        </div>
      </section>

      <CtaBand areaName={l.name} areaSlug={l.slug} />
    </>
  );
}
