import { describe, expect, it } from 'vitest';
import { formatOffset, formatRelative, isRangePreset, resolveRange } from './time';

// 2026-12-15 16:00:00 UTC = 20:00 in Dubai (UTC+4), 08:00 in San Francisco (UTC-8).
const NOW = Date.UTC(2026, 11, 15, 16, 0, 0);

describe('resolveRange', () => {
  it('starts "today" at midnight in the site timezone, not the viewer’s', () => {
    expect(resolveRange('today', 'Asia/Dubai', NOW)).toEqual({
      fromUtc: Date.UTC(2026, 11, 14, 20, 0, 0),
      toUtc: NOW,
    });
    expect(resolveRange('today', 'America/Los_Angeles', NOW).fromUtc).toBe(
      Date.UTC(2026, 11, 15, 8, 0, 0)
    );
  });

  it('covers a rolling 24 hours', () => {
    const r = resolveRange('24h', 'Asia/Dubai', NOW);
    expect(r.toUtc - r.fromUtc).toBe(24 * 3600 * 1000);
  });

  it('covers today plus the six previous site-local days', () => {
    expect(resolveRange('7d', 'Asia/Dubai', NOW).fromUtc).toBe(Date.UTC(2026, 11, 8, 20, 0, 0));
  });
});

describe('formatting', () => {
  it('labels timezone offsets', () => {
    expect(formatOffset(NOW, 'Asia/Kolkata')).toBe('UTC+05:30');
  });

  it('describes elapsed time briefly', () => {
    expect(formatRelative(NOW - 2_000, NOW)).toBe('just now');
    expect(formatRelative(NOW - 42_000, NOW)).toBe('42s ago');
    expect(formatRelative(NOW - 5 * 60_000, NOW)).toBe('5m ago');
  });

  it('accepts only known presets', () => {
    expect(isRangePreset('7d')).toBe(true);
    expect(isRangePreset('30d')).toBe(false);
    expect(isRangePreset(null)).toBe(false);
  });
});
