import { cn } from '@/lib/utils';

/**
 * Decorative plan of a venue: three zones and a few people drifting between
 * them. Purely illustrative, hidden from assistive tech.
 */
const PEOPLE = [
  { x: 92, y: 88, d: 0, path: 'a' },
  { x: 150, y: 130, d: -3, path: 'b' },
  { x: 260, y: 70, d: -6, path: 'a' },
  { x: 330, y: 150, d: -1.5, path: 'c' },
  { x: 410, y: 96, d: -4.5, path: 'b' },
  { x: 230, y: 210, d: -2, path: 'c' },
  { x: 120, y: 230, d: -7, path: 'a' },
  { x: 440, y: 230, d: -5, path: 'c' },
];

export function FloorPlan({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 520 300"
      aria-hidden="true"
      className={cn('overflow-visible text-ink-foreground', className)}
      fill="none"
    >
      <style>{`
        @keyframes fp-a { 0%,100%{transform:translate(0,0)} 50%{transform:translate(18px,-10px)} }
        @keyframes fp-b { 0%,100%{transform:translate(0,0)} 50%{transform:translate(-14px,16px)} }
        @keyframes fp-c { 0%,100%{transform:translate(0,0)} 50%{transform:translate(22px,8px)} }
        @keyframes fp-ring { 0%{r:5;opacity:.7} 100%{r:26;opacity:0} }
        .fp-p { animation-duration: 9s; animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
        @media (prefers-reduced-motion: reduce) { .fp-p, .fp-ring { animation: none !important; } }
      `}</style>

      {/* outer walls */}
      <path
        d="M10 10h500v280H10z"
        stroke="currentColor"
        strokeOpacity=".35"
        strokeWidth="1.5"
        strokeDasharray="0"
      />
      {/* internal walls with door gaps */}
      <path
        d="M200 10v95M200 135v155M360 10v150M360 190v100M200 175h60M290 175h70"
        stroke="currentColor"
        strokeOpacity=".22"
        strokeWidth="1.5"
      />
      {/* restricted zone hatch */}
      <defs>
        <pattern id="fp-hatch" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 8L8 0" stroke="var(--signal)" strokeOpacity=".35" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="361" y="11" width="148" height="149" fill="url(#fp-hatch)" />

      {/* zone labels */}
      <g
        fill="currentColor"
        fillOpacity=".45"
        fontSize="10"
        fontFamily="var(--font-mono)"
        letterSpacing=".08em"
      >
        <text x="24" y="32">
          CONCOURSE
        </text>
        <text x="216" y="32">
          RETAIL
        </text>
        <text x="376" y="32" fill="var(--signal)" fillOpacity=".9">
          RESTRICTED
        </text>
        <text x="216" y="200">
          FOOD COURT
        </text>
      </g>

      {/* a restricted-zone entry */}
      <circle cx="430" cy="110" r="4" fill="var(--signal)" />
      <circle
        cx="430"
        cy="110"
        r="5"
        stroke="var(--signal)"
        className="fp-ring"
        style={{ animation: 'fp-ring 2.4s ease-out infinite' }}
      />

      {PEOPLE.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="3.25"
          fill="currentColor"
          fillOpacity=".8"
          className="fp-p"
          style={{ animationName: `fp-${p.path}`, animationDelay: `${p.d}s` }}
        />
      ))}

      {/* scale bar */}
      <g stroke="currentColor" strokeOpacity=".4">
        <path d="M10 300v6M60 300v6M10 303h50" />
      </g>
      <text
        x="68"
        y="307"
        fill="currentColor"
        fillOpacity=".4"
        fontSize="9"
        fontFamily="var(--font-mono)"
      >
        10 m
      </text>
    </svg>
  );
}
