'use client';

import Link from 'next/link';
import { useState } from 'react';
import { brands } from '@/config/brands';

/**
 * A slowly rotating strip of brand names. It has a pause button (WCAG 2.2.2),
 * pauses on hover and keyboard focus, and stays still for visitors who prefer
 * reduced motion.
 */
export function BrandCarousel() {
  const [paused, setPaused] = useState(false);

  const item = (b: (typeof brands)[number], hidden = false) => (
    <li key={`${b.name}${hidden ? '-dup' : ''}`} aria-hidden={hidden || undefined} className="flex flex-none items-center gap-8 px-8 sm:gap-12 sm:px-12">
      <span className="flex flex-col items-center text-center">
        <span className="whitespace-nowrap font-sans text-[1.6rem] font-bold tracking-[-0.01em] text-ivory sm:text-[2rem]">{b.name}</span>
        <span className="mt-1 whitespace-nowrap text-[0.78rem] uppercase tracking-[0.16em] text-muted-dark">{b.types}</span>
      </span>
      <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="flex-none text-brass">
        <rect x="1.5" y="1.5" width="7" height="7" transform="rotate(45 5 5)" fill="currentColor" />
      </svg>
    </li>
  );

  return (
    <section className="on-dark border-b border-line-dark bg-ink-2 text-ivory" aria-labelledby="brands-title">
      <div className="wrap flex flex-wrap items-end justify-between gap-4 pt-10">
        <div>
          <p className="eyebrow">Brands we install</p>
          <h2 id="brands-title" className="mt-2 text-[1.7rem] sm:text-[2rem]">
            Popular camera, doorbell and alarm brands — installed and set up.
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-secondary !min-h-[2.75rem] !py-2 text-[0.95rem] motion-reduce:hidden"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
        >
          {paused ? 'Play' : 'Pause'}
          <span className="sr-only"> the brand slideshow</span>
        </button>
      </div>

      <div className="brand-marquee relative mt-8 overflow-hidden pb-10" data-paused={paused || undefined}>
        <ul className="brand-track flex w-max">
          {brands.map((b) => item(b))}
          {brands.map((b) => item(b, true))}
        </ul>
      </div>

      <p className="wrap pb-8 text-[0.85rem] text-muted-dark">
        We’re an independent installer, not affiliated with or endorsed by these manufacturers. Brand names are trademarks of their owners. Don’t see yours?{' '}
        <Link className="link" href="/services/customer-owned-equipment-installation">
          We also install most other battery and wireless equipment
        </Link>
        .
      </p>
    </section>
  );
}
