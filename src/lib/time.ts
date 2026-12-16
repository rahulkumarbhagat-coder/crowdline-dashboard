import { TZDate } from '@date-fns/tz';
import { startOfDay, subDays } from 'date-fns';

export const RANGE_PRESETS = ['today', '24h', '7d'] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];

export const RANGE_LABELS: Record<RangePreset, { short: string; long: string }> = {
  today: { short: 'Today', long: 'since midnight' },
  '24h': { short: '24h', long: 'in the last 24 hours' },
  '7d': { short: '7d', long: 'in the last 7 days' },
};

export function isRangePreset(value: unknown): value is RangePreset {
  return typeof value === 'string' && (RANGE_PRESETS as readonly string[]).includes(value);
}

/**
 * Turns a preset into epoch-millis bounds. "Today" and "7d" follow the site's
 * own calendar day, not the viewer's, so a Dubai site's "today" starts at
 * midnight in Dubai wherever the dashboard is opened.
 */
export function resolveRange(preset: RangePreset, timezone: string, now = Date.now()) {
  const local = new TZDate(now, timezone);
  switch (preset) {
    case 'today':
      return { fromUtc: startOfDay(local).getTime(), toUtc: now };
    case '24h':
      return { fromUtc: now - 24 * 60 * 60 * 1000, toUtc: now };
    case '7d':
      return { fromUtc: startOfDay(subDays(local, 6)).getTime(), toUtc: now };
  }
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function formatter(timezone: string, options: Intl.DateTimeFormatOptions) {
  const key = timezone + JSON.stringify(options);
  let f = formatters.get(key);
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, ...options });
    formatters.set(key, f);
  }
  return f;
}

export function formatTime(utc: number, timezone: string, withSeconds = false) {
  return formatter(timezone, {
    hour: '2-digit',
    minute: '2-digit',
    ...(withSeconds ? { second: '2-digit' } : {}),
    hourCycle: 'h23',
  }).format(utc);
}

export function formatDayTime(utc: number, timezone: string) {
  return formatter(timezone, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(utc);
}

export function formatDate(utc: number, timezone: string) {
  return formatter(timezone, { weekday: 'long', day: 'numeric', month: 'long' }).format(utc);
}

/** "UTC+04:00" style offset label for a timezone at a given moment. */
export function formatOffset(utc: number, timezone: string) {
  const part = formatter(timezone, { timeZoneName: 'longOffset' })
    .formatToParts(utc)
    .find((p) => p.type === 'timeZoneName');
  return part?.value.replace('GMT', 'UTC') || 'UTC';
}

export function formatRelative(utc: number, now = Date.now()) {
  const s = Math.max(0, Math.round((now - utc) / 1000));
  if (s < 5) return 'just now';
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}
