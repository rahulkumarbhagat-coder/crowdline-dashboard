const integer = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export function formatInt(n: number | null | undefined) {
  return n == null || Number.isNaN(n) ? '—' : integer.format(Math.round(n));
}

export function formatCompact(n: number) {
  return n < 10_000 ? integer.format(Math.round(n)) : compact.format(n);
}

/** 21.84 → "21m 50s"; 95.5 → "1h 35m". */
export function formatMinutes(minutes: number | null | undefined) {
  if (minutes == null || Number.isNaN(minutes)) return '—';
  const totalSeconds = Math.round(minutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, '0')}s`;
  return `${s}s`;
}

export function percent(part: number, total: number) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => w && !/^(mr|mrs|ms|miss|dr)\.?$/i.test(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
}
