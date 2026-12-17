import { pageMetadata } from '@/lib/seo';
import { builderSettings } from '@/config/pricing';
import { serviceSchema } from '@/lib/schema';
import { Breadcrumbs, ButtonLink, CheckList, JsonLd, SectionHeader } from '@/components/ui';
import { CtaBand } from '@/components/sections';
import { PackageCards, PackageTable } from '@/components/Packages';
import { SystemBuilder } from '@/components/SystemBuilder';

const description =
  'Build your home security system online: cameras, video doorbells and wireless alarms for Toronto and GTA homes. Use equipment you already have, or have us supply it, then send it to us to price.';

export const metadata = pageMetadata({
  title: 'Build Your Security System: Cameras, Doorbells & Alarms',
  description,
  path: '/build-your-system',
});

export default function BuildYourSystemPage() {
  return (
    <>
      <JsonLd data={serviceSchema({ name: 'Home security system supply and installation', description, path: '/build-your-system' })} />
      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16">
          <Breadcrumbs items={[{ name: 'Build your system', path: '/build-your-system' }]} />
          <div className="mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <SectionHeader
              as="h1"
              eyebrow="Build your system"
              title="Already bought cameras? We install them. Don’t have any yet? We supply the right ones and install them."
            />
            <div>
              <p className="text-[1.12rem] text-muted">
                {builderSettings.showPrices
                  ? 'Pick a starting package, change anything you like, and see an estimate as you go. When it looks right, send it to us and we’ll confirm the price in writing.'
                  : 'Pick a starting package and change anything you like. When it looks right, send it to us with your phone number and we’ll go over the options and price with you.'}
              </p>
              <CheckList className="mt-5 text-[0.98rem]" items={['Mix and match: keep what you have, we supply the rest', 'Nothing is booked until you accept a written quote']} />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16" aria-labelledby="packages">
        <div className="wrap">
          <SectionHeader id="packages" eyebrow="Starting points" title="Packages you can change" intro="Request a package as it is, or open it in the builder below and add, remove or swap anything." />
          <div className="mt-10">
            <PackageCards />
          </div>
        </div>
      </section>

      <section id="builder" className="scroll-mt-24 border-t border-line bg-ivory py-16" aria-labelledby="builder-title">
        <div className="wrap">
          <SectionHeader id="builder-title" eyebrow={builderSettings.showPrices ? 'Live estimate' : 'Your system'} title="Build your system" />
          <noscript>
            <style>{'.kt-builder{display:none}'}</style>
            <div className="mt-8 space-y-6">
              <p className="text-muted">The interactive builder needs JavaScript. Here are our starting packages; tell us what you want on the estimate form and we’ll price it for you.</p>
              <PackageTable />
              <ButtonLink href="/request-an-estimate">Request an estimate</ButtonLink>
            </div>
          </noscript>
          <div className="mt-10">
            <SystemBuilder />
          </div>
        </div>
      </section>

      <CtaBand title="Rather talk it through?" body="Send a short estimate request with what you have and what you want. We’ll reply during business hours and recommend what fits your home." />
    </>
  );
}
