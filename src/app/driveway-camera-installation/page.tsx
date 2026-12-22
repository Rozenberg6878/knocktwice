import Link from 'next/link';
import { HomeModel3D } from '@/components/HomeModel3D';
import { pageMetadata } from '@/lib/seo';
import { serviceSchema, offersFor, faqSchema } from '@/lib/schema';
import { serviceHref } from '@/config/services';
import { equipment } from '@/config/pricing';
import { getPackage } from '@/lib/builder';
import { Breadcrumbs, ButtonLink, CheckList, DashList, Eyebrow, FaqList, JsonLd, SectionHeader } from '@/components/ui';
import { CtaBand } from '@/components/sections';
import { requestHref } from '@/components/Packages';

const path = '/driveway-camera-installation';
const description =
  'Driveway security cameras for car theft concerns in Toronto and the GTA: placement, night vision, lighting and alerts set up properly. We install cameras you own, or supply them.';

export const metadata = pageMetadata({
  title: 'Driveway Camera Installation in Toronto & the GTA (Car Theft Prevention)',
  description,
  path,
});

const placement = [
  {
    title: 'One camera that sees the whole car',
    body: 'Usually mounted on the garage or the front corner of the house, about 2.5 to 3 metres up and angled down. High enough to be hard to reach or knock off, low enough that a person standing next to the car is shown as a face, not the top of a hood.',
  },
  {
    title: 'One camera that sees how people arrive',
    body: 'Covering the end of the driveway and the walk up to the car from the street. This is the camera that records someone approaching, how many people there are and which way they leave.',
  },
  {
    title: 'The doorbell covers the front door',
    body: 'Thieves sometimes stand close to the front door to pick up the signal from a keyless fob inside. A video doorbell records anyone who lingers there and alerts you while it happens.',
  },
  {
    title: 'Aimed at your property, not the neighbours’',
    body: 'We angle cameras and set privacy zones so they cover your driveway and entrances rather than a neighbour’s windows or yard, and we keep the street out of the motion zone so passing cars don’t fill your phone with alerts.',
  },
];

const faqs = [
  {
    q: 'Will cameras stop my car from being stolen?',
    a: 'No camera can promise that. What a well-placed system does is make your driveway a less attractive target, alert you on your phone while someone is at the car, and record clear video for the police and your insurer. It works best alongside the basics: a steering wheel lock, keeping keyless fobs in a signal-blocking pouch away from the front door, and parking in the garage if you have one.',
  },
  {
    q: 'Can the camera read licence plates?',
    a: 'Sometimes, but don’t count on it with a general-purpose camera. Reading a plate, especially at night, needs a camera aimed tightly at the spot where cars slow down and a setup tuned for it. A wide view of the whole driveway usually shows the vehicle and the people clearly but not the plate. If plates matter to you, tell us and we’ll talk through what is realistic at your home.',
  },
  {
    q: 'There’s no outlet near my driveway. Is that a problem?',
    a: 'Not for the cameras we install. They run on rechargeable batteries, and a small solar panel can keep a camera charged on a sunny wall. We don’t do hardwired electrical work, so hardwired floodlights are not something we install.',
  },
  {
    q: 'Will my Wi-Fi reach the driveway?',
    a: 'We check the signal at every mounting spot before we mount anything. If it’s weak, we’ll tell you, and adding a mesh point or other coverage is quoted separately.',
  },
  {
    q: 'Do I need a subscription?',
    a: 'It depends on the brand. Some cameras need the maker’s cloud plan to save video; others can record to a base station or SD card at home. We explain the options for the equipment you choose, and any plan is between you and the maker.',
  },
  {
    q: 'I already bought cameras. Can you install them on my driveway?',
    a: 'Yes. Tell us the brand and model and we’ll confirm they’re suitable for outdoor use where you want them, then mount, connect and set them up like any other installation.',
  },
];

export default function DrivewayCamerasPage() {
  const pkg = getPackage('driveway')!;
  const pkgItems = Object.entries(pkg.items).map(([k, n]) => `${n} × ${equipment[k as keyof typeof equipment].label.toLowerCase()}`);

  return (
    <>
      <JsonLd data={serviceSchema({ name: 'Driveway security camera installation', description, path, offers: offersFor(['cameras', 'doorbell']), about: ['securityCamera', 'motorVehicleTheft'] })} />
      <JsonLd data={faqSchema(faqs)} />
      <section className="border-b border-line">
        <div className="wrap pt-8 pb-16 lg:pb-20">
          <Breadcrumbs
            items={[
              { name: 'Services', path: '/services' },
              { name: 'Security cameras', path: serviceHref('security-camera-installation') },
              { name: 'Driveway cameras', path },
            ]}
          />
          <div className="mt-10 grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:items-end">
            <div>
              <Eyebrow>Toronto &amp; the GTA</Eyebrow>
              <h1 className="mt-5 text-[2.6rem] leading-[1.05] sm:text-[3.4rem]">Driveway camera installation, set up with car theft in mind.</h1>
              <p className="mt-6 max-w-2xl text-[1.18rem] text-muted">
                Car theft from driveways has been a widely reported problem across Toronto and the GTA. Cameras won’t make a car impossible to steal, but placed and tuned properly they put a visible deterrent on the driveway, wake you with an alert while someone is at the car, and record what happened clearly enough to be useful afterwards.
              </p>
              <div className="mt-8 flex flex-col gap-3 xs:flex-row">
                <ButtonLink href={requestHref('driveway')}>Request the Driveway package</ButtonLink>
                <ButtonLink href="/build-your-system?pkg=driveway#builder" variant="secondary">
                  Customise it
                </ButtonLink>
              </div>
            </div>
            <div className="border-t-4 border-brass bg-paper p-6">
              <p className="text-[0.8rem] font-bold uppercase tracking-[0.16em] text-brass-deep">Package</p>
              <p className="mt-1 font-serif text-[1.8rem] leading-tight">{pkg.name}</p>
              <CheckList className="mt-4" items={[...pkgItems, 'Placement planned with you on the day', 'Night alerts and motion zones set up']} />
              <p className="mt-4 text-[0.95rem] text-muted">Already have cameras? We install those instead. Want more coverage? Add cameras in the builder.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="placement">
        <div className="wrap">
          <SectionHeader id="placement" eyebrow="Placement" title="Where the cameras go matters more than which camera you buy." />
          <div className="on-dark mt-10 bg-ink text-ivory">
            <HomeModel3D
              qty={{ outdoorCamera: 2, doorbell: 1, floodlightCamera: 1 }}
              framing="driveway"
              className="aspect-[4/3] w-full sm:aspect-[21/9]"
              label="3D model of a driveway with two cameras covering the car from the house and the garage"
            />
          </div>
          <dl className="mt-12 grid gap-x-10 md:grid-cols-2">
            {placement.map((p) => (
              <div key={p.title} className="border-t-2 border-ink py-7">
                <dt className="font-serif text-[1.5rem] leading-tight">{p.title}</dt>
                <dd className="mt-3 text-muted">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="on-dark bg-ink py-20 text-ivory" aria-labelledby="night">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeader id="night" eyebrow="After dark" title="Night vision and lighting" />
            <p className="mt-6 text-muted-dark">
              Most driveway incidents happen at night, so the night picture is the one that counts. Infrared night vision works in total darkness but shows black and white, and it can bounce off a nearby soffit, wall or windshield and wash the image out. Colour night vision shows the colour of a car or a jacket, but it needs some light to work with.
            </p>
            <p className="mt-4 text-muted-dark">
              We check the view after dark where we can, move a camera away from surfaces that cause glare, and look at whether a spotlight camera or a motion-activated light would help. Light coming on when someone steps onto the driveway is a deterrent in its own right.
            </p>
          </div>
          <div>
            <h2 className="text-[1.6rem]">Alerts you’ll actually notice</h2>
            <DashList
              className="mt-6"
              items={[
                'Person and vehicle detection turned on where the camera supports it',
                'Motion zones drawn around the car, not the sidewalk or the street',
                'Louder or priority alerts overnight, quieter during the day',
                'Access shared with everyone in the household who should get alerts',
                'A test at the car with you, so you see exactly what an alert looks like',
              ]}
            />
          </div>
        </div>
      </section>

      <section className="py-20" aria-labelledby="what-we-install">
        <div className="wrap grid gap-14 lg:grid-cols-2">
          <div>
            <SectionHeader id="what-we-install" eyebrow="What we install" title="Battery and solar cameras. No wiring, no holes through walls." />
            <CheckList
              className="mt-8"
              items={[
                'Outdoor battery cameras on the house or garage',
                'Spotlight cameras with a built-in light for dark corners',
                'Solar panels to keep battery cameras charged',
                'A video doorbell for the front door',
                'A home storage device, if your camera records locally',
              ]}
            />
            <p className="mt-6 text-muted">
              Bring your own equipment, or have us supply it. See how{' '}
              <Link href="/services/customer-owned-equipment-installation" className="link">
                installing your own equipment
              </Link>{' '}
              works.
            </p>
          </div>
          <div>
            <h2 className="text-[1.6rem]">Not included</h2>
            <DashList
              className="mt-6 text-muted"
              items={['Hardwired floodlights, wiring or any electrical work', 'Licence-plate recognition systems', 'Professional monitoring', 'Improving Wi-Fi coverage (quoted separately if needed)', 'Cloud recording plans from the camera maker']}
            />
            <p className="mt-8 border-l-2 border-brass pl-4 text-muted">
              Related:{' '}
              <Link href={serviceHref('security-camera-installation')} className="link">
                security camera installation
              </Link>
              ,{' '}
              <Link href={serviceHref('video-doorbell-installation')} className="link">
                video doorbells
              </Link>{' '}
              and{' '}
              <Link href="/build-your-system" className="link">
                all packages
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-paper py-20" aria-labelledby="driveway-faq">
        <div className="wrap grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
          <SectionHeader id="driveway-faq" eyebrow="Questions" title="Driveway cameras: common questions" />
          <FaqList items={faqs} />
        </div>
      </section>

      <CtaBand title="Worried about your car on the driveway?" body="Tell us about your driveway and what you already have. We’ll suggest where cameras should go and how many you actually need." />
    </>
  );
}
