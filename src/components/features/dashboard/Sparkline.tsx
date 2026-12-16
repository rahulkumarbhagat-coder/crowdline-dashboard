interface SparklineProps {
  points: { ts: number; value: number }[];
  className?: string;
}

/** Tiny trend line of the most recent live readings. Scales to its box. */
export function Sparkline({ points, className }: SparklineProps) {
  if (points.length < 2) {
    return (
      <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" className={className}>
        <line
          x1="0"
          x2="100"
          y1="12"
          y2="12"
          stroke="var(--border-strong)"
          strokeDasharray="2 3"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const t0 = points[0]!.ts;
  const tSpan = points[points.length - 1]!.ts - t0 || 1;
  const coords = points.map((p) => [
    ((p.ts - t0) / tSpan) * 100,
    22 - ((p.value - min) / span) * 20,
  ]);
  const line = coords
    .map(([x, y], i) => `${i ? 'L' : 'M'}${x!.toFixed(2)} ${y!.toFixed(2)}`)
    .join('');
  const [lx, ly] = coords[coords.length - 1]!;

  return (
    <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true" className={className}>
      <path d={`${line}L100 24L0 24Z`} fill="var(--signal)" fillOpacity="0.08" />
      <path
        d={line}
        fill="none"
        stroke="var(--signal)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
      <circle cx={lx} cy={ly} r="1.6" fill="var(--signal)" />
    </svg>
  );
}
