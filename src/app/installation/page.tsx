import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import { brands } from '@/config/brands';
import { brandPageHref, brandPages } from '@/content/brandPages';
import { Breadcrumbs, ButtonLink, Eyebrow } from '@/components/ui';
import { CtaBand } from '@/components/sections';

const path = '/installation';

export const metadata = pageMetadata({
  title: 'Security Camera & Doorbell Brands We Install in Toronto & the GTA',
  description:
    'We install Ring, Google Nest, Reolink, eufy, Arlo, Lorex and other battery and Wi-Fi security cameras, doorbells and alarms in Toronto and the GTA, whether you bought them or we supply them.',
  path,
});

export default function BrandsIndexPage() {
  const covered = new Set(brandPages.map((b) => b.brand.toLowerCase()));
  const alsoInstall = brands.filter((b) => !covered.has(b.name.toLowerCase()));
  return (
    <>
      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16">
          <Breadcrumbs items={[{ name: 'Brands we install', path }]} />
          <Eyebrow className="mt-10">Bring your own, or we supply it</Eyebrow>
          <h1 className="mt-5 max-w-4xl text-[2.6rem] leading-[1.05] sm:text-[3.4rem]">Security camera and doorbell brands we install</h1>
          <p className="mt-6 max-w-2xl text-[1.18rem] text-muted">
            Already bought a camera kit, doorbell or alarm? We install battery and Wi-Fi equipment from most major brands. Don’t have anything yet? We can recommend and supply it.
          </p>
        </div>
      </section>
      <section className="py-16">
        <div className="wrap">
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {brandPages.map((b) => (
              <li key={b.slug} className="bg-ivory p-7">
                <h2 className="font-serif text-[1.6rem] leading-tight">
                  <Link href={brandPageHref(b.slug)} className="hover:text-brass-deep">
                    {b.brand}
                  </Link>
                </h2>
                <p className="mt-2 text-muted">{b.products}</p>
                <Link href={brandPageHref(b.slug)} className="link mt-4 inline-block font-bold">
                  {b.brand} installation →
                </Link>
              </li>
            ))}
          </ul>
          {alsoInstall.length > 0 && (
            <p className="mt-10 max-w-3xl text-muted">
              We also install {alsoInstall.map((b) => b.name).join(', ')}. Not sure if yours is on the list? Send us the model number with your estimate request.
            </p>
          )}
          <div className="mt-8">
            <ButtonLink href="/request-an-estimate">Request an estimate</ButtonLink>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
