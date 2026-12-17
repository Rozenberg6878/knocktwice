import Link from 'next/link';
import { builderSettings, equipment, formatPrice } from '@/config/pricing';
import { encodeBuild, newConfig, packageFromPrices, packages, type Package, type PackageId } from '@/lib/builder';
import { Arrow } from './ui';
import { PackageScene } from './PackageScenes';
import { Tilt } from './Tilt';

const contents = (items: Package['items']) =>
  Object.entries(items)
    .filter(([, n]) => (n ?? 0) > 0)
    .map(([k, n]) => `${n} × ${equipment[k as keyof typeof equipment].label.toLowerCase()}`);

const builderHref = (id: string) => `/build-your-system?pkg=${id}#builder`;
/** Straight to the estimate form with this package filled in (item counts only). */
export const requestHref = (id: PackageId) => `/request-an-estimate?${encodeBuild(newConfig(id, 'supply'))}`;

/** The four starting points. Plain server-rendered links: works without JavaScript. */
export function PackageCards({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  return (
    <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 xl:grid-cols-4">
      {packages.map((p) => {
        const from = builderSettings.showPrices ? packageFromPrices(p.id) : { own: null, supply: null };
        const items = contents(p.items);
        const optional = p.optional ? contents(p.optional) : [];
        return (
          <li key={p.id} className="relative flex flex-col bg-ivory p-7">
            <div className="-mx-7 -mt-7 mb-7 border-b border-line bg-paper px-5 pt-6 pb-0 text-ink">
              <Tilt>
                <PackageScene id={p.id} className="mx-auto block h-auto w-full max-w-[22rem]" />
              </Tilt>
            </div>
            <H className="font-serif text-[1.7rem] leading-tight">{p.name}</H>
            <p className="mt-3 text-muted">{p.tagline}</p>
            {items.length > 0 && (
              <ul className="mt-4 space-y-1 text-[0.98rem]">
                {items.map((t) => (
                  <li key={t}>{t}</li>
                ))}
                {optional.map((t) => (
                  <li key={t} className="text-muted">
                    Optional: {t}
                  </li>
                ))}
              </ul>
            )}
            {p.note && <p className="mt-4 font-bold text-brass-deep">{p.note}</p>}
            {builderSettings.showPrices && (
            <dl className="mt-auto space-y-3 pt-6 text-[0.95rem]">
              {p.id === 'custom' ? (
                <div>
                  <dt className="text-muted">Price</dt>
                  <dd className="font-bold">Live estimate as you build</dd>
                </div>
              ) : (
                <>
                  <div>
                    <dt className="text-muted">Installation only (you supply)</dt>
                    <dd className="font-serif text-[1.45rem] leading-tight">{from.own !== null ? `from ${formatPrice(from.own)}` : 'Quoted'}</dd>
                  </div>
                  <div>
                    <dt className="text-muted">We supply and install</dt>
                    <dd className={from.supply !== null ? 'font-serif text-[1.45rem] leading-tight' : 'font-bold'}>
                      {from.supply !== null ? `from ${formatPrice(from.supply)}` : 'Quoted once we confirm the models'}
                    </dd>
                  </div>
                </>
              )}
            </dl>
            )}
            <div className="mt-auto flex flex-col gap-2 pt-6">
              {p.id !== 'custom' && (
                <Link href={requestHref(p.id)} className="btn btn-primary justify-center" aria-label={`Request the ${p.name}`}>
                  Request this package <Arrow />
                </Link>
              )}
              <Link
                href={builderHref(p.id)}
                className={p.id === 'custom' ? 'btn btn-primary justify-center' : 'inline-flex min-h-[44px] items-center gap-2 font-bold text-brass-deep hover:underline'}
                aria-label={p.id === 'custom' ? undefined : `Customise the ${p.name}`}
              >
                {p.id === 'custom' ? 'Start building' : 'Customise it first'} <Arrow />
              </Link>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Compact comparison table: the no-JavaScript fallback for the configurator. */
export function PackageTable() {
  const rows = packages.filter((p) => p.id !== 'custom');
  return (
    <table className="data-table">
      <caption className="sr-only">Starter packages</caption>
      <thead>
        <tr>
          <th scope="col">Package</th>
          <th scope="col">Includes</th>
          {builderSettings.showPrices && (
            <>
              <th scope="col" className="text-right">
                Installation only
              </th>
              <th scope="col" className="text-right">
                We supply and install
              </th>
            </>
          )}
          <th scope="col">
            <span className="sr-only">Request</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((p) => {
          const from = builderSettings.showPrices ? packageFromPrices(p.id) : { own: null, supply: null };
          return (
            <tr key={p.id}>
              <th scope="row">{p.name}</th>
              <td>{contents(p.items).join(', ')}</td>
              {builderSettings.showPrices && (
                <>
                  <td className="text-right whitespace-nowrap">{from.own !== null ? `from ${formatPrice(from.own)}` : 'Quoted'}</td>
                  <td className="text-right">{from.supply !== null ? `from ${formatPrice(from.supply)}` : 'Quoted once we confirm the models'}</td>
                </>
              )}
              <td>
                <Link className="link" href={requestHref(p.id)}>
                  Request this package
                </Link>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
