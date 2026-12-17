/**
 * Small spot drawings for the process steps and the "bring your own / we
 * supply" panels. Same line-and-brass hand as the rest of the site.
 */

const BRASS = 'var(--color-brass)';
const BRASS_L = 'var(--color-brass-light)';
const PAPER = 'var(--color-ivory)';

const svg = (className: string) => ({ viewBox: '0 0 120 80', className, 'aria-hidden': true, focusable: false }) as const;

/** Step 1: a short message being sent. */
function Message({ className = '' }) {
  return (
    <svg {...svg(className)}>
      <rect x="14" y="10" width="62" height="60" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M24 24h30M24 34h40M24 44h34" stroke="currentColor" strokeWidth="1.4" opacity="0.5" />
      <rect x="24" y="54" width="22" height="8" rx="1.5" fill={BRASS} />
      <path d="M86 40 L112 28 L104 56 L96 46 Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M96 46 L112 28" stroke="currentColor" strokeWidth="1.2" />
      <path d="M78 52 q6 -2 10 -8" fill="none" stroke={BRASS} strokeWidth="1.4" strokeDasharray="2 3" />
    </svg>
  );
}

/** Step 2: looking over the property. */
function Review({ className = '' }) {
  return (
    <svg {...svg(className)}>
      <path d="M10 40 L44 14 L78 40" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="18" y="38" width="52" height="34" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <rect x="26" y="46" width="12" height="10" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <rect x="46" y="50" width="12" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="84" cy="44" r="15" fill={PAPER} stroke="currentColor" strokeWidth="2" />
      <circle cx="84" cy="44" r="10" fill={BRASS_L} opacity="0.35" />
      <path d="M95 55 L110 70" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M74 72h-70" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** Step 3: the written quote. */
function Quote({ className = '' }) {
  return (
    <svg {...svg(className)}>
      <path d="M34 6 h44 l12 12 v56 h-56 z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M78 6 v12 h12" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {[26, 34, 42].map((y) => (
        <g key={y}>
          <path d={`M42 ${y}h26`} stroke="currentColor" strokeWidth="1.3" opacity="0.5" />
          <path d={`M74 ${y}h8`} stroke="currentColor" strokeWidth="1.3" opacity="0.7" />
        </g>
      ))}
      <path d="M42 52h40" stroke="currentColor" strokeWidth="1.6" />
      <path d="M70 60h12" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="50" cy="64" r="7" fill="none" stroke={BRASS} strokeWidth="1.6" />
      <path d="M46.5 64 l2.5 2.5 l5 -5" fill="none" stroke={BRASS} strokeWidth="1.6" />
    </svg>
  );
}

/** Step 4: installed, tested, handed over. */
function Install({ className = '' }) {
  return (
    <svg {...svg(className)}>
      <path d="M8 8v66" stroke="currentColor" strokeWidth="1.6" opacity="0.5" />
      <rect x="8" y="16" width="4" height="10" fill="currentColor" />
      <path d="M12 23 L18 28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <g transform="rotate(24 30 32)">
        <rect x="16" y="25" width="28" height="13" rx="4.5" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
        <circle cx="40" cy="31.5" r="3.4" fill="currentColor" />
        <circle cx="40" cy="31.5" r="1.3" fill={BRASS_L} />
      </g>
      {/* ladder */}
      <path d="M30 74 L46 40 M44 74 L58 40" stroke="currentColor" strokeWidth="1.6" />
      {[48, 58, 68].map((y) => (
        <path key={y} d={`M${46 - (y - 40) * 0.5} ${y}h${12.5}`} stroke="currentColor" strokeWidth="1.4" />
      ))}
      {/* phone with the live view */}
      <rect x="76" y="20" width="30" height="52" rx="5" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
      <rect x="80" y="27" width="22" height="26" fill="currentColor" opacity="0.1" />
      <path d="M84 40 l4 4 l9 -9" fill="none" stroke={BRASS} strokeWidth="2" />
      <path d="M86 64h10" stroke="currentColor" strokeWidth="1.4" />
      <path d="M4 74h112" stroke="currentColor" strokeWidth="1.4" opacity="0.6" />
    </svg>
  );
}

export const stepIllustrations = [Message, Review, Quote, Install];

/** "Already bought it?": an opened box with a camera inside. */
export function BoxIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden="true" focusable="false">
      <g transform="rotate(-14 78 40)">
        <rect x="52" y="26" width="48" height="22" rx="8" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <circle cx="90" cy="37" r="6" fill="currentColor" />
        <circle cx="90" cy="37" r="2.3" fill={BRASS_L} />
      </g>
      <path d="M30 52 h100 v50 h-100 z" fill={PAPER} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M30 52 L14 34 h42 l14 18 M130 52 l16 -18 h-42 l-14 18" fill={PAPER} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M70 52 v50" stroke="currentColor" strokeWidth="1" opacity="0.35" />
      <rect x="84" y="68" width="34" height="20" fill="none" stroke={BRASS} strokeWidth="1.4" />
      <path d="M89 74h24M89 80h16" stroke={BRASS} strokeWidth="1.2" />
      <path d="M40 66 l6 -6 l6 6 M46 60 v12" fill="none" stroke="currentColor" strokeWidth="1.3" opacity="0.6" />
    </svg>
  );
}

/** "Don't have any yet?": a short, chosen kit. */
export function KitIllustration({ className = '' }) {
  return (
    <svg viewBox="0 0 160 110" className={className} aria-hidden="true" focusable="false">
      <path d="M8 98 h144" stroke="currentColor" strokeWidth="1.6" />
      <g>
        <rect x="14" y="40" width="54" height="24" rx="8.5" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <circle cx="57" cy="52" r="7" fill="currentColor" />
        <circle cx="57" cy="52" r="2.6" fill={BRASS_L} />
        <path d="M26 64 v12 h-8 v22 M18 76 h16" fill="none" stroke="currentColor" strokeWidth="2" />
      </g>
      <g transform="translate(80 36)">
        <rect x="0" y="0" width="20" height="50" rx="10" fill="currentColor" />
        <circle cx="10" cy="13" r="4.2" fill={BRASS_L} />
        <circle cx="10" cy="35" r="5.8" fill="none" stroke={BRASS_L} strokeWidth="1.6" />
      </g>
      <g transform="translate(112 52)">
        <rect x="0" y="0" width="32" height="30" rx="8" fill={PAPER} stroke="currentColor" strokeWidth="1.8" />
        <circle cx="16" cy="15" r="7" fill="currentColor" />
        <circle cx="16" cy="15" r="2.6" fill={BRASS_L} />
        <path d="M10 30 l-3 16 h18 l-3 -16" fill={PAPER} stroke="currentColor" strokeWidth="1.6" />
      </g>
      <circle cx="140" cy="22" r="11" fill="none" stroke={BRASS} strokeWidth="1.6" />
      <path d="M134.5 22 l4 4 l7 -8" fill="none" stroke={BRASS} strokeWidth="1.8" />
    </svg>
  );
}
