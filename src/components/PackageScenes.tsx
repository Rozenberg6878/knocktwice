/**
 * Package drawings, in the same hand as illustrations.tsx: architectural
 * elevations with brass for the equipment. They are generic and schematic —
 * not a specific brand or product, and not a photo of a job we did.
 */
import type { PackageId } from '@/lib/builder';

const BRASS = 'var(--color-brass)';
const BRASS_L = 'var(--color-brass-light)';
const PAPER = 'var(--color-ivory)';
const INK = 'var(--color-ink)';

/** Outdoor camera on a wall bracket. (x, y) is the bracket; `dir` 1 faces right, -1 left. */
function Cam({ x, y, dir = 1, tilt = 24, s = 0.78 }: { x: number; y: number; dir?: 1 | -1; tilt?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${dir * s} ${s})`}>
      <rect x="-2.5" y="-7" width="5" height="12" fill={INK} />
      <path d="M0 3 L7 9" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <g transform={`rotate(${tilt} 9 11)`}>
        <rect x="5" y="5" width="25" height="12" rx="4.5" fill={PAPER} stroke={INK} strokeWidth="1.6" />
        <circle cx="26" cy="11" r="3.4" fill={INK} />
        <circle cx="26" cy="11" r="1.3" fill={BRASS_L} />
      </g>
    </g>
  );
}

/** Dashed field-of-view wedge from a lens point. */
function View({ from, to }: { from: [number, number]; to: [[number, number], [number, number]] }) {
  const [a, b] = to;
  return (
    <g>
      <path d={`M${from[0]} ${from[1]} L${a[0]} ${a[1]} L${b[0]} ${b[1]} Z`} fill={BRASS} opacity="0.1" />
      <path d={`M${from[0]} ${from[1]} L${a[0]} ${a[1]} M${from[0]} ${from[1]} L${b[0]} ${b[1]}`} stroke={BRASS} strokeWidth="1" strokeDasharray="2.5 4" opacity="0.9" />
    </g>
  );
}

function Doorbell({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-5" y="0" width="10" height="24" rx="5" fill={INK} />
      <circle cx="0" cy="6.5" r="2.2" fill={BRASS_L} />
      <circle cx="0" cy="16.5" r="3" fill="none" stroke={BRASS_L} strokeWidth="1.3" />
    </g>
  );
}

function Window({ x, y, w, h, panes = 2 }: { x: number; y: number; w: number; h: number; panes?: 1 | 2 | 4 }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={PAPER} stroke="currentColor" strokeWidth="1.5" />
      {panes >= 2 && <path d={`M${x + w / 2} ${y}v${h}`} stroke="currentColor" strokeWidth="1" opacity="0.6" />}
      {panes === 4 && <path d={`M${x} ${y + h / 2}h${w}`} stroke="currentColor" strokeWidth="1" opacity="0.6" />}
      <path d={`M${x + 4} ${y + h - 5} L${x + w * 0.45} ${y + 5}`} stroke="currentColor" strokeWidth="0.8" opacity="0.18" />
      <path d={`M${x - 3} ${y + h + 1.5}h${w + 6}`} stroke="currentColor" strokeWidth="2" />
    </g>
  );
}

function Shrub({ x, y, r = 14 }: { x: number; y: number; r?: number }) {
  const d = `M${x - r} ${y} A${r * 0.55} ${r * 0.55} 0 0 1 ${x - r * 0.3} ${y - r * 0.95} A${r * 0.6} ${r * 0.6} 0 0 1 ${x + r * 0.5} ${y - r * 0.8} A${r * 0.55} ${r * 0.55} 0 0 1 ${x + r} ${y} Z`;
  return (
    <g>
      <path d={d} fill={PAPER} stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
      <path d={`M${x - r * 0.2} ${y - r * 0.45} q${r * 0.2} ${-r * 0.15} ${r * 0.4} 0`} fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
    </g>
  );
}

const Ground = () => (
  <g>
    <path d="M0 196h360" stroke="currentColor" strokeWidth="1.8" />
    {[18, 52, 96, 140, 205, 250, 300, 338].map((x) => (
      <path key={x} d={`M${x} 202h${10 + (x % 7)}`} stroke="currentColor" strokeWidth="1" opacity="0.25" />
    ))}
  </g>
);

function DoorbellScene() {
  return (
    <>
      {/* siding */}
      {Array.from({ length: 12 }, (_, i) => 30 + i * 14).map((y) => (
        <path key={y} d={`M0 ${y}h104M262 ${y}h98`} stroke="currentColor" strokeWidth="1" opacity="0.13" />
      ))}
      {/* porch light */}
      <circle cx="88" cy="96" r="20" fill={BRASS_L} opacity="0.16" />
      <path d="M104 90h-8" stroke="currentColor" strokeWidth="2.4" />
      <path d="M78 84h20l-2.5 6h-15z" fill="currentColor" />
      <rect x="80" y="90" width="16" height="20" fill={PAPER} stroke="currentColor" strokeWidth="1.5" />
      <circle cx="88" cy="100" r="2.6" fill={BRASS} />
      {/* doorway: post and rising lintel, as in the logo */}
      <path d="M108 52 L244 26 L244 36 L118 60 L118 196 L108 196 Z" fill="currentColor" />
      {/* door */}
      <rect x="128" y="66" width="80" height="130" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
      <rect x="140" y="78" width="56" height="44" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <rect x="140" y="132" width="56" height="52" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <circle cx="198" cy="130" r="3" fill={BRASS} />
      {/* sidelight */}
      <rect x="216" y="66" width="20" height="130" fill={PAPER} stroke="currentColor" strokeWidth="1.5" />
      {[86, 106, 126, 146, 166].map((y) => (
        <path key={y} d={`M216 ${y}h20`} stroke="currentColor" strokeWidth="0.8" opacity="0.4" />
      ))}
      {/* doorbell + signal */}
      <Doorbell x={252} y={104} s={1.15} />
      {[10, 17, 24].map((r, i) => (
        <path key={r} d={`M${266 + 0} ${112 - r * 0.7} a${r} ${r} 0 0 1 0 ${r * 1.4}`} transform={`translate(${i * 2} 0)`} fill="none" stroke={BRASS} strokeWidth="1.5" strokeLinecap="round" opacity={1 - i * 0.25} />
      ))}
      {/* phone receiving the ring */}
      <g transform="translate(304 76) rotate(8)">
        <rect x="0" y="0" width="34" height="62" rx="6" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
        <rect x="4" y="8" width="26" height="36" rx="1.5" fill="currentColor" opacity="0.1" />
        <circle cx="17" cy="21" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
        <path d="M8 40 C9 31 25 31 26 40" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
        <circle cx="11" cy="52" r="3.5" fill={BRASS} />
        <circle cx="23" cy="52" r="3.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </g>
      {/* steps */}
      <path d="M122 196v4h92v-4" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {/* planter */}
      <path d="M50 170h28l-3 26h-22z" fill={PAPER} stroke="currentColor" strokeWidth="1.4" />
      <path d="M64 170 C63 156 54 148 44 144 M64 170 C65 154 74 146 84 142 M64 170 C63 158 64 148 66 138" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.8" />
      <Ground />
    </>
  );
}

function DrivewayScene() {
  return (
    <>
      {/* house */}
      <path d="M14 98 L92 46 L170 98 Z" fill="var(--color-paper)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="24" y="96" width="140" height="100" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
      <Window x={40} y={114} w={34} h={30} />
      <rect x="104" y="124" width="30" height="72" fill={PAPER} stroke="currentColor" strokeWidth="1.5" />
      <circle cx="129" cy="160" r="2" fill="currentColor" />
      <Doorbell x={145} y={140} s={0.75} />
      {/* garage */}
      <path d="M160 108 L246 90 L326 108 Z" fill="var(--color-paper)" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <rect x="164" y="106" width="154" height="90" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
      <rect x="180" y="124" width="122" height="72" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {[138, 152, 166, 180].map((y) => (
        <path key={y} d={`M180 ${y}h122`} stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
      ))}
      {/* cameras and their views onto the driveway */}
      <View from={[184, 108]} to={[[214, 196], [356, 196]]} />
      <View from={[300, 120]} to={[[176, 196], [300, 196]]} />
      <Cam x={168} y={114} dir={1} tilt={34} />
      <Cam x={314} y={114} dir={-1} tilt={28} />
      {/* car on the driveway */}
      <g>
        <path
          d="M196 188 V174 Q198 166 210 165 L230 162 Q244 146 262 145 L294 145 Q308 146 320 160 L332 163 Q342 165 343 176 V188 Z"
          fill={PAPER}
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path d="M238 161 Q249 151 262 150 L276 150 V161 Z M281 150 H294 Q304 151 313 161 H281 Z" fill="currentColor" opacity="0.12" stroke="currentColor" strokeWidth="1" />
        <path d="M206 174 h8 M334 172 h6" stroke={BRASS} strokeWidth="2.4" strokeLinecap="round" />
        {[220, 318].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="188" r="10" fill={PAPER} stroke="currentColor" strokeWidth="1.7" />
            <circle cx={cx} cy="188" r="4" fill="currentColor" opacity="0.6" />
          </g>
        ))}
      </g>
      <Shrub x={60} y={196} r={13} />
      <Ground />
    </>
  );
}

function WholeHomeScene() {
  return (
    <>
      {/* roof and walls */}
      <rect x="226" y="28" width="16" height="36" fill={PAPER} stroke="currentColor" strokeWidth="1.4" />
      <path d="M224 28h20" stroke="currentColor" strokeWidth="2" />
      <path d="M36 78 L180 20 L324 78 Z" fill="var(--color-paper)" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      {[44, 56, 68].map((y) => (
        <path key={y} d={`M${180 - (y - 20) * 2.48} ${y}h${(y - 20) * 4.96}`} stroke="currentColor" strokeWidth="0.8" opacity="0.16" />
      ))}
      <rect x="50" y="76" width="260" height="120" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
      {/* upper windows */}
      <Window x={74} y={90} w={38} h={30} panes={4} />
      <Window x={161} y={90} w={38} h={30} panes={4} />
      <Window x={248} y={90} w={38} h={30} panes={4} />
      {/* ground floor */}
      <Window x={74} y={142} w={44} h={34} />
      <rect x="164" y="140" width="32" height="56" fill={PAPER} stroke="currentColor" strokeWidth="1.5" />
      <path d="M158 140 h44" stroke="currentColor" strokeWidth="2" />
      <circle cx="190" cy="170" r="2" fill="currentColor" />
      <Doorbell x={207} y={156} s={0.7} />
      {/* window with an indoor camera on the sill */}
      <Window x={242} y={142} w={44} h={34} />
      <g transform="translate(250 162)">
        <rect x="0" y="0" width="12" height="11" rx="3" fill={PAPER} stroke={INK} strokeWidth="1.3" />
        <circle cx="6" cy="5" r="2.4" fill={INK} />
        <circle cx="6" cy="5" r="0.9" fill={BRASS_L} />
        <path d="M3 13.5h6" stroke={INK} strokeWidth="1.5" />
      </g>
      {/* four outdoor cameras */}
      <View from={[40, 86]} to={[[4, 196], [44, 196]]} />
      <View from={[320, 86]} to={[[316, 196], [356, 196]]} />
      <Cam x={54} y={84} dir={-1} tilt={52} />
      <Cam x={306} y={84} dir={1} tilt={52} />
      <Cam x={54} y={136} dir={-1} tilt={16} />
      <Cam x={306} y={136} dir={1} tilt={16} />
      <Shrub x={134} y={196} r={11} />
      <Shrub x={228} y={196} r={11} />
      <path d="M170 196 v6 h20 v-6" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <Ground />
    </>
  );
}

function CustomScene() {
  return (
    <>
      {/* layout grid, like a workbench mat */}
      {Array.from({ length: 9 }, (_, i) => 28 + i * 40).map((x) => (
        <path key={`v${x}`} d={`M${x} 10v196`} stroke="currentColor" strokeWidth="0.6" opacity="0.12" />
      ))}
      {Array.from({ length: 5 }, (_, i) => 26 + i * 40).map((y) => (
        <path key={`h${y}`} d={`M0 ${y}h360`} stroke="currentColor" strokeWidth="0.6" opacity="0.12" />
      ))}
      {/* outdoor camera */}
      <g transform="translate(30 42)">
        <rect x="0" y="0" width="78" height="34" rx="12" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <circle cx="62" cy="17" r="10" fill={INK} />
        <circle cx="62" cy="17" r="4" fill={BRASS_L} />
        <path d="M14 34 v12 h20" fill="none" stroke="currentColor" strokeWidth="2.6" />
      </g>
      {/* video doorbell */}
      <g transform="translate(140 34)">
        <rect x="0" y="0" width="28" height="70" rx="14" fill={INK} />
        <circle cx="14" cy="18" r="6" fill={BRASS_L} />
        <circle cx="14" cy="48" r="8" fill="none" stroke={BRASS_L} strokeWidth="2" />
      </g>
      {/* indoor camera */}
      <g transform="translate(200 40)">
        <rect x="0" y="0" width="44" height="40" rx="10" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <circle cx="22" cy="20" r="10" fill={INK} />
        <circle cx="22" cy="20" r="3.6" fill={BRASS_L} />
        <path d="M14 40 l-4 18 h24 l-4 -18" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
      </g>
      {/* alarm keypad */}
      <g transform="translate(272 32)">
        <rect x="0" y="0" width="58" height="80" rx="5" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <rect x="8" y="8" width="42" height="13" rx="1.5" fill="none" stroke={BRASS} strokeWidth="1.5" />
        {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={15 + c * 14} cy={33 + r * 12} r="3.2" fill="currentColor" opacity={0.8} />))}
      </g>
      {/* door contact */}
      <g transform="translate(34 136)">
        <rect x="0" y="0" width="16" height="44" rx="3" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
        <rect x="22" y="8" width="10" height="28" rx="2.5" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
        <path d="M16 22 h6" stroke={BRASS} strokeWidth="2" strokeDasharray="2 2" />
      </g>
      {/* motion sensor */}
      <g transform="translate(92 132)">
        <path d="M0 0 h44 v30 q0 22 -22 22 q-22 0 -22 -22 z" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <path d="M8 32 a14 12 0 0 0 28 0 z" fill={BRASS_L} opacity="0.5" stroke="currentColor" strokeWidth="1.2" />
      </g>
      {/* chime */}
      <g transform="translate(168 132)">
        <circle cx="24" cy="26" r="24" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        {[-8, 0, 8].map((dy) => (
          <path key={dy} d={`M12 ${26 + dy} h24`} stroke="currentColor" strokeWidth="1.2" opacity="0.5" />
        ))}
        <circle cx="24" cy="26" r="4" fill={BRASS} />
      </g>
      {/* the empty slot: whatever you add */}
      <g transform="translate(244 128)">
        <rect x="0" y="0" width="86" height="60" rx="8" fill="none" stroke={BRASS} strokeWidth="1.6" strokeDasharray="5 5" />
        <path d="M43 18 v24 M31 30 h24" stroke={BRASS} strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </>
  );
}

const scenes: Record<PackageId, { draw: () => React.JSX.Element; label: string }> = {
  doorbell: { draw: DoorbellScene, label: 'Drawing of a front door with a video doorbell beside it, sending an alert to a phone' },
  driveway: { draw: DrivewayScene, label: 'Drawing of a house and garage with two outdoor cameras covering a car on the driveway, and a doorbell at the front door' },
  'whole-home': { draw: WholeHomeScene, label: 'Drawing of a two-storey house with four outdoor cameras at the corners, a video doorbell and an indoor camera on a window sill' },
  custom: { draw: CustomScene, label: 'Drawing of security equipment laid out on a grid, with an empty space for whatever you add' },
};

export function PackageScene({ id, className = '' }: { id: PackageId; className?: string }) {
  const scene = scenes[id];
  if (!scene) return null;
  const Draw = scene.draw;
  return (
    <svg viewBox="0 0 360 212" className={className} role="img" aria-label={scene.label}>
      <Draw />
    </svg>
  );
}
