'use client';

import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

export type MapPoint = {
  name: string;
  lat: number;
  lng: number;
  href?: string;
  /** 'focus' = the page's own area, 'gta' = GTA municipality, 'nearby' = outside the GTA. */
  kind: 'focus' | 'gta' | 'nearby';
};

type Props = {
  points: MapPoint[];
  /** Fixed centre/zoom. If omitted the map fits all points. */
  center?: [number, number];
  zoom?: number;
  label: string;
  tileUrl: string;
  attribution: string;
  maxZoom: number;
  providerName: string;
  /** Show the focus point's name permanently. */
  labelFocus?: boolean;
  className?: string;
  fallbackHref: string;
};

const style = {
  focus: { radius: 11, color: '#1d1b19', weight: 3, fillColor: '#a8894f', fillOpacity: 0.95 },
  gta: { radius: 7, color: '#75602f', weight: 2, fillColor: '#a8894f', fillOpacity: 0.85 },
  nearby: { radius: 6, color: '#75602f', weight: 2, fillColor: '#faf6ef', fillOpacity: 0.95 },
} as const;

/**
 * A real, live OpenStreetMap map (Leaflet). It loads automatically as the
 * visitor scrolls near it, so pages stay fast. Each marker links to its
 * service-area page.
 */
export function LiveMap({ points, center, zoom, label, tileUrl, attribution, maxZoom, providerName, labelFocus = true, className = '', fallbackHref }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<'idle' | 'ready' | 'error'>('idle');

  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !el.current) return;
    let map: import('leaflet').Map | undefined;
    let cancelled = false;
    import('leaflet')
      .then((L) => {
        if (cancelled || !el.current) return;
        map = L.map(el.current, { scrollWheelZoom: false, keyboard: true, attributionControl: true });
        L.tileLayer(tileUrl, { attribution, maxZoom }).addTo(map);

        // Draw the less important markers first so the focus marker sits on top.
        const order = { nearby: 0, gta: 1, focus: 2 } as const;
        [...points]
          .sort((a, b) => order[a.kind] - order[b.kind])
          .forEach((p) => {
            const m = L.circleMarker([p.lat, p.lng], style[p.kind]).addTo(map!);
            if (p.kind === 'focus' && labelFocus) {
              m.bindTooltip(p.name, { permanent: true, direction: 'top', offset: [0, -10], className: 'kt-tip kt-tip-focus' });
            } else {
              m.bindTooltip(p.name, { direction: 'top', offset: [0, -6], className: 'kt-tip' });
            }
            if (p.href) {
              const href = p.href;
              m.on('click', () => {
                window.location.href = href;
              });
            }
          });

        if (center) map.setView(center, zoom ?? 10);
        else map.fitBounds(L.latLngBounds(points.map((p) => [p.lat, p.lng] as [number, number])), { padding: [28, 28] });
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, [visible, points, center, zoom, tileUrl, attribution, maxZoom, labelFocus]);

  return (
    <figure className={`border border-line bg-paper ${className}`}>
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/11]">
        <div ref={el} tabIndex={0} role="region" aria-label={`${label}. Live map: use arrow keys to pan and plus or minus to zoom.`} className="kt-map absolute inset-0" />
        {status !== 'ready' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-paper text-[0.95rem] text-muted">
            {status === 'error' ? (
              <span className="pointer-events-auto px-6 text-center">
                The live map couldn’t load.{' '}
                <a className="link" href={fallbackHref} target="_blank" rel="noopener noreferrer">
                  Open it in {providerName}
                </a>
                .
              </span>
            ) : (
              'Loading live map…'
            )}
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line px-4 py-3 text-[0.9rem] text-muted">
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          {points.some((p) => p.kind === 'gta' || p.kind === 'focus') && (
            <span className="flex items-center gap-2">
              <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="#a8894f" stroke="#75602f" strokeWidth="1.6" /></svg>
              GTA
            </span>
          )}
          {points.some((p) => p.kind === 'nearby') && (
            <span className="flex items-center gap-2">
              <svg width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.2" fill="#faf6ef" stroke="#75602f" strokeWidth="1.6" /></svg>
              Nearby, outside the GTA
            </span>
          )}
          <span>Markers show areas we serve, not offices.</span>
        </span>
        <a className="link" href={fallbackHref} target="_blank" rel="noopener noreferrer">
          Open larger map<span className="sr-only"> in {providerName} (opens in a new tab)</span>
        </a>
      </figcaption>
    </figure>
  );
}
