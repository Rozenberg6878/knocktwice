/**
 * Original line-and-silhouette sketch of the Toronto waterfront skyline at
 * dusk (CN Tower, the stadium dome and the downtown towers), with a row of
 * GTA homes in front protected by cameras, a video doorbell and Wi-Fi.
 * Decorative only. Drawn for this site; not a photo or a traced image.
 *
 * The skyline is drawn on a 1600-wide canvas and shifted into view; the homes
 * are scaled up in the foreground.
 */

const IVORY = '#faf6ef';
const BRASS = '#d2b77f';
const BODY = '#24211e';
const FAR = '#302c28';

type B = [x: number, w: number, top: number];
const GROUND = 470;

// Distant towers (drawn first, no outline).
const far: B[] = [
  [930, 34, 330], [1100, 30, 260], [1290, 30, 215], [1352, 26, 170], [1395, 30, 150], [1450, 28, 205], [1498, 34, 240], [1555, 30, 285],
  [20, 70, 410], [240, 60, 400], [520, 80, 395], [760, 70, 380], [860, 50, 360],
];
// Downtown towers.
const towers: B[] = [
  [962, 38, 300], [1006, 46, 255], [1268, 44, 150], [1318, 38, 205], [1362, 50, 120], [1418, 40, 182], [1464, 56, 228], [1526, 42, 268], [1572, 40, 318],
  [790, 54, 372], [852, 44, 352], [905, 46, 340],
];

// Tiny deterministic hash so the lit windows are stable between renders.
const lit = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

function Windows({ x, w, top }: { x: number; w: number; top: number }) {
  const out: React.ReactNode[] = [];
  for (let wy = top + 10; wy < GROUND - 10; wy += 13) {
    for (let wx = x + 6; wx < x + w - 6; wx += 9) {
      const r = lit(wx, wy);
      if (r < 0.55) continue;
      out.push(<rect key={`${wx}-${wy}`} x={wx} y={wy} width="4" height="6" fill={r > 0.9 ? BRASS : IVORY} opacity={r > 0.9 ? 0.85 : 0.13} />);
    }
  }
  return <>{out}</>;
}

function House({ x, w, wall, peak, children }: { x: number; w: number; wall: number; peak: number; children?: React.ReactNode }) {
  return (
    <g>
      <path d={`M${x} ${GROUND} V${wall} L${x + w / 2} ${peak} L${x + w} ${wall} V${GROUND} Z`} fill="#1a1816" stroke={IVORY} strokeOpacity="0.75" strokeWidth="1.6" strokeLinejoin="round" />
      <path d={`M${x - 8} ${wall + 4} L${x + w / 2} ${peak - 4} L${x + w + 8} ${wall + 4}`} fill="none" stroke={IVORY} strokeOpacity="0.9" strokeWidth="2" strokeLinejoin="round" />
      {children}
    </g>
  );
}

function Camera({ x, y, flip = false, cone }: { x: number; y: number; flip?: boolean; cone: string }) {
  const s = flip ? -1 : 1;
  return (
    <g>
      <path d={cone} fill="url(#kt-cone)" />
      <g transform={`translate(${x} ${y}) scale(${s} 1)`}>
        <path d="M0 -6 V2" stroke={IVORY} strokeWidth="2" />
        <rect x="-2" y="0" width="16" height="8" rx="2.5" transform="rotate(22)" fill={IVORY} />
        <circle cx="11" cy="9.5" r="1.8" fill={BRASS} />
      </g>
    </g>
  );
}

export function TorontoSkyline({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 1000 760" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="kt-glow">
          <stop offset="0" stopColor={BRASS} stopOpacity="0.22" />
          <stop offset="0.6" stopColor={BRASS} stopOpacity="0.07" />
          <stop offset="1" stopColor={BRASS} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="kt-cone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={BRASS} stopOpacity="0.55" />
          <stop offset="1" stopColor={BRASS} stopOpacity="0.04" />
        </linearGradient>
        <radialGradient id="kt-bell">
          <stop offset="0" stopColor={BRASS} stopOpacity="0.9" />
          <stop offset="1" stopColor={BRASS} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The city across the water, behind the homes */}
      <g transform="translate(-690 60)">
      {/* Dusk glow on the horizon */}
      <ellipse cx="1230" cy={GROUND} rx="560" ry="360" fill="url(#kt-glow)" />

      {/* Far layer */}
      {far.map(([x, w, top]) => (
        <rect key={`f${x}`} x={x} y={top} width={w} height={GROUND - top} fill={FAR} />
      ))}

      {/* Stadium dome */}
      <g stroke={IVORY} strokeOpacity="0.7" strokeWidth="1.5" fill={BODY}>
        <path d="M1060 470 V436 Q1130 384 1200 436 V470 Z" />
        <path d="M1072 428 Q1130 392 1188 428" fill="none" strokeOpacity="0.45" />
        <path d="M1130 406 V470 M1095 420 V470 M1165 420 V470" fill="none" strokeOpacity="0.3" />
      </g>

      {/* Downtown towers */}
      {towers.map(([x, w, top]) => (
        <g key={`t${x}`}>
          <rect x={x} y={top} width={w} height={GROUND - top} fill={BODY} stroke={IVORY} strokeOpacity="0.32" strokeWidth="1.2" />
          <Windows x={x} w={w} top={top} />
        </g>
      ))}
      {/* A few rooftop details */}
      <path d="M1384 120 V96 M1486 228 L1492 210 L1498 228 M1290 150 V138 H1300 V150" stroke={IVORY} strokeOpacity="0.5" strokeWidth="1.4" fill="none" />

      {/* CN Tower */}
      <g stroke={IVORY} strokeWidth="1.6" strokeLinejoin="round">
        <path d="M1214 470 L1225 196 H1235 L1246 470 Z" fill={BODY} strokeOpacity="0.85" />
        <path d="M1230 196 V470" strokeOpacity="0.25" />
        <path d="M1226 166 L1227.5 110 H1232.5 L1234 166 Z" fill={BODY} strokeOpacity="0.85" />
        <rect x="1211" y="166" width="38" height="12" rx="5" fill={BODY} />
        <rect x="1204" y="177" width="52" height="15" rx="7" fill={BODY} />
        <path d="M1209 184.5 H1251" stroke={BRASS} strokeWidth="2.2" />
        <rect x="1214" y="191" width="32" height="7" rx="2" fill={BODY} strokeOpacity="0.85" />
        <rect x="1222" y="99" width="16" height="11" rx="3.5" fill={BODY} />
        <path d="M1230 99 V22" strokeWidth="2" />
        <path d="M1230 22 V8" strokeWidth="1.2" />
      </g>
      <circle cx="1230" cy="8" r="3" fill={BRASS} />

      {/* Shoreline and Lake Ontario */}
      <path d={`M0 ${GROUND} H1600`} stroke={IVORY} strokeOpacity="0.5" strokeWidth="1.5" />
      <g stroke={IVORY} strokeLinecap="round" strokeWidth="1.4">
        <path d="M1150 486 H1300 M1340 486 H1420 M960 486 H1080" strokeOpacity="0.22" />
        <path d="M1190 500 H1270 M1010 500 H1100 M1380 500 H1460 M760 500 H860" strokeOpacity="0.14" />
        <path d="M1216 512 H1244 M1100 512 H1160 M600 512 H660" strokeOpacity="0.1" />
        <path d="M1226 478 V492 M1234 482 V500" stroke={BRASS} strokeOpacity="0.35" />
      </g>

      </g>

      {/* The street in front */}
      <path d="M0 600 H1000" stroke="#faf6ef" strokeOpacity="0.12" />

      {/* GTA homes in front, protected */}
      <g transform="translate(-40 129) scale(1.3)">
        <House x={120} w={180} wall={384} peak={330}>
          <rect x="140" y="400" width="34" height="30" fill={BRASS} opacity="0.75" />
          <rect x="246" y="400" width="34" height="30" fill={IVORY} opacity="0.12" stroke={IVORY} strokeOpacity="0.4" />
          <rect x="194" y="418" width="30" height="52" fill="#141210" stroke={IVORY} strokeOpacity="0.6" />
          <circle cx="236" cy="440" r="11" fill="url(#kt-bell)" />
          <rect x="233" y="434" width="6" height="12" rx="2" fill={IVORY} />
          <circle cx="236" cy="438.5" r="1.6" fill={BRASS} />
        </House>
        <Camera x={118} y={392} flip cone="M110 400 L40 470 L130 470 Z" />
        <Camera x={302} y={392} cone="M310 400 L330 470 L392 470 Z" />

        <House x={340} w={130} wall={414} peak={372}>
          <rect x="356" y="428" width="28" height="22" fill={IVORY} opacity="0.12" stroke={IVORY} strokeOpacity="0.4" />
          <rect x="418" y="430" width="24" height="40" fill="#141210" stroke={IVORY} strokeOpacity="0.6" />
        </House>
        {/* Wi-Fi coverage */}
        <g fill="none" stroke={BRASS} strokeWidth="2.4" strokeLinecap="round">
          <path d="M392 352 Q405 342 418 352" opacity="0.95" />
          <path d="M384 343 Q405 327 426 343" opacity="0.7" />
          <path d="M376 334 Q405 312 434 334" opacity="0.45" />
          <circle cx="405" cy="359" r="2.6" fill={BRASS} stroke="none" />
        </g>

        <House x={510} w={200} wall={388} peak={338}>
          <rect x="530" y="404" width="34" height="28" fill={IVORY} opacity="0.12" stroke={IVORY} strokeOpacity="0.4" />
          <rect x="590" y="404" width="34" height="28" fill={BRASS} opacity="0.6" />
          <rect x="644" y="420" width="52" height="50" fill="#141210" stroke={IVORY} strokeOpacity="0.6" />
          <path d="M644 432 H696 M644 444 H696 M644 456 H696" stroke={IVORY} strokeOpacity="0.25" />
        </House>
        <Camera x={712} y={394} cone="M718 402 L726 470 L800 470 Z" />

        {/* Shield badge: the security we offer */}
        <g transform="translate(752 334)">
          <path d="M0 0 L22 -9 L44 0 V18 C44 34 32 44 22 48 C12 44 0 34 0 18 Z" fill="#1a1816" stroke={BRASS} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12 21 L19 28 L33 13" fill="none" stroke={BRASS} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}
