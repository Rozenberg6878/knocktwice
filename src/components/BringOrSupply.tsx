import { ButtonLink, Eyebrow, SectionHeader } from './ui';
import { PackageCards } from './Packages';
import { BoxIllustration, KitIllustration } from './SpotIllustrations';

/** "Bring your own, or we supply" explainer plus the package cards. Used on the homepage and camera pages. */
export function BringOrSupply({ id = 'bring-or-supply', className = 'py-20 lg:py-24' }: { id?: string; className?: string }) {
  return (
    <section className={className} aria-labelledby={id}>
      <div className="wrap">
        <SectionHeader id={id} eyebrow="Bring your own, or we supply" title="Your equipment, or ours. Installed either way." />
        <div className="mt-10 grid gap-px border border-line bg-line md:grid-cols-2">
          <div className="bg-ivory p-7 sm:p-8">
            <BoxIllustration className="mb-6 h-24 w-auto text-ink" />
            <Eyebrow>Already bought it?</Eyebrow>
            <p className="mt-3 font-serif text-[1.6rem] leading-tight">We install the equipment you have.</p>
            <p className="mt-3 text-muted">
              Cameras, a doorbell or an alarm kit still in the box? Tell us the brand and model. We confirm it suits your home before we come, then install, connect and test it.
            </p>
          </div>
          <div className="bg-ivory p-7 sm:p-8">
            <KitIllustration className="mb-6 h-24 w-auto text-ink" />
            <Eyebrow>Don’t have any yet?</Eyebrow>
            <p className="mt-3 font-serif text-[1.6rem] leading-tight">We supply the right equipment and install it.</p>
            <p className="mt-3 text-muted">
              Tell us what you want to cover and we’ll suggest equipment that fits your home and Wi-Fi. Have some of it already? We supply just the rest.
            </p>
          </div>
        </div>
        <h3 className="mt-14 text-[1.8rem]">Start from a package</h3>
        <p className="mt-2 max-w-2xl text-muted">Request one as it is, or customise it: add cameras, swap items, or tell us which pieces you already have.</p>
        <div className="mt-8">
          <PackageCards />
        </div>
        <div className="mt-8">
          <ButtonLink href="/build-your-system" variant="secondary">
            Build your own system
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
