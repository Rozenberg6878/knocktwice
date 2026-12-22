import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pageMetadata } from '@/lib/seo';
import { serviceSchema, offersFor, faqSchema } from '@/lib/schema';
import { serviceHref } from '@/config/services';
import { brandPageHref, brandPages, getBrandPage } from '@/content/brandPages';
import { Breadcrumbs, ButtonLink, CheckList, Eyebrow, FaqList, JsonLd, SectionHeader } from '@/components/ui';
import { CtaBand } from '@/components/sections';

export const dynamicParams = false;
export function generateStaticParams() {
  return brandPages.map((b) => ({ brand: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = await params;
  const b = getBrandPage(brand);
  if (!b) return {};
  return pageMetadata({ title: b.title, description: b.description, path: brandPageHref(b.slug) });
}

export default async function BrandInstallPage({ params }: { params: Promise<{ brand: string }> }) {
  const { brand } = await params;
  const b = getBrandPage(brand);
  if (!b) notFound();
  const path = brandPageHref(b.slug);
  const others = brandPages.filter((o) => o.slug !== b.slug);

  return (
    <>
      <JsonLd data={serviceSchema({ name: `${b.brand} ${b.products.toLowerCase()}`, description: b.description, path, offers: offersFor(['cameras', 'doorbell']) })} />
      <JsonLd data={faqSchema(b.faqs)} />
      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16 lg:pb-20">
          <Breadcrumbs
            items={[
              { name: 'Brands we install', path: '/installation' },
              { name: b.brand, path },
            ]}
          />
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <Eyebrow>Toronto &amp; the GTA</Eyebrow>
              <h1 className="mt-5 text-[2.6rem] leading-[1.05] sm:text-[3.4rem]">
                {b.brand} {b.products}
              </h1>
              <p className="mt-6 max-w-2xl text-[1.18rem] text-muted">{b.intro}</p>
              <div className="mt-8 flex flex-col gap-3 xs:flex-row">
                <ButtonLink href="/request-an-estimate">Request an estimate</ButtonLink>
                <ButtonLink href="/build-your-system#builder" variant="secondary">
                  Build your system
                </ButtonLink>
              </div>
            </div>
            <div className="border-t-4 border-brass bg-paper p-6">
              <p className="text-[0.8rem] font-bold uppercase tracking-[0.16em] text-brass-deep">Two ways to start</p>
              <p className="mt-3 font-serif text-[1.5rem] leading-tight">Already bought it?</p>
              <p className="mt-1 text-muted">We install your {b.brand} equipment and set it up in the app.</p>
              <p className="mt-5 font-serif text-[1.5rem] leading-tight">Don’t have it yet?</p>
              <p className="mt-1 text-muted">We can recommend and supply equipment that suits your home, and install it in the same visit.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="we-set-up">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeader id="we-set-up" eyebrow="What we install" title={`${b.brand} equipment we set up`} />
            <CheckList className="mt-8" items={b.weSetUp} />
          </div>
          <dl>
            {b.goodToKnow.map((g) => (
              <div key={g.title} className="border-t-2 border-ink py-7">
                <dt className="font-serif text-[1.5rem] leading-tight">{g.title}</dt>
                <dd className="mt-3 text-muted">{g.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="border-t border-line bg-paper py-20" aria-labelledby="brand-faq">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
          <SectionHeader id="brand-faq" eyebrow="Questions" title={`${b.brand} installation: common questions`} />
          <FaqList items={b.faqs} />
        </div>
      </section>

      <section className="py-16" aria-labelledby="related">
        <div className="wrap">
          <h2 id="related" className="text-[1.6rem]">
            Related
          </h2>
          <p className="mt-4 max-w-3xl text-muted">
            See how{' '}
            <Link href={serviceHref('customer-owned-equipment-installation')} className="link">
              installing equipment you already own
            </Link>{' '}
            works, read about{' '}
            <Link href="/driveway-camera-installation" className="link">
              driveway cameras
            </Link>
            , or get help with{' '}
            <Link href={serviceHref('troubleshooting-and-support')} className="link">
              a system that isn’t working
            </Link>
            . We also install{' '}
            {others.map((o, i) => (
              <span key={o.slug}>
                <Link href={brandPageHref(o.slug)} className="link">
                  {o.brand}
                </Link>
                {i < others.length - 2 ? ', ' : i === others.length - 2 ? ' and ' : ''}
              </span>
            ))}
            .
          </p>
        </div>
      </section>

      <CtaBand title={`Ready to get your ${b.brand} system working properly?`} body="Tell us what you have, or what you’d like, and where it should go. We’ll reply with a clear written estimate." />
    </>
  );
}
