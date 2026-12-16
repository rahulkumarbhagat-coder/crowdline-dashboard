import type { RangePreset } from './time';
import { formatDayTime, formatTime } from './time';

/** Axis label for an hourly bucket: "14:00", or "Tue 14:00" when the range spans days. */
export function bucketLabel(utc: number, timezone: string, range: RangePreset) {
  return range === '7d' ? formatDayTime(utc, timezone) : formatTime(utc, timezone);
}

/** Drops leading empty hours (before the simulator or the venue opened). */
export function trimLeadingEmpty<T>(rows: T[], isEmpty: (row: T) => boolean) {
  const first = rows.findIndex((r) => !isEmpty(r));
  return first <= 0 ? rows : rows.slice(first);
}

export function peakOf<T>(rows: T[], value: (row: T) => number) {
  let best: T | undefined;
  for (const r of rows) if (!best || value(r) > value(best)) best = r;
  return best;
}
