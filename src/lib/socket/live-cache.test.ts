import { describe, expect, it } from 'vitest';
import type { AlertEvent, LiveOccupancyEvent } from '@/types/live.types';
import { applyAlert, applyOccupancy, MAX_ALERTS } from './live-cache';

const occ = (over: Partial<LiveOccupancyEvent>): LiveOccupancyEvent => ({
  ts: 1000,
  siteId: 's',
  siteOccupancy: 10,
  zoneId: 'z1',
  zoneOccupancy: 4,
  genderCount: { male: 6, female: 4 },
  ...over,
});

const alert = (id: string): AlertEvent => ({
  ts: 1,
  eventId: id,
  direction: 'zone-entry',
  personId: 'p',
  personName: 'P',
  severity: 'high',
  zoneId: 'z',
  zoneName: 'Z',
  siteId: 's',
  siteName: 'S',
});

describe('applyOccupancy', () => {
  it('keeps per-zone counts from separate events', () => {
    const a = applyOccupancy(undefined, occ({}));
    const b = applyOccupancy(
      a,
      occ({ ts: 2000, zoneId: 'z2', zoneOccupancy: 6, siteOccupancy: 11 })
    );
    expect(b.zones).toEqual({ z1: 4, z2: 6 });
    expect(b.siteOccupancy).toBe(11);
    expect(b.history.map((h) => h.value)).toEqual([10, 11]);
  });

  it('does not grow history for repeated identical readings', () => {
    const a = applyOccupancy(undefined, occ({}));
    const b = applyOccupancy(a, occ({ ts: 1500 }));
    expect(b.history).toHaveLength(1);
  });
});

describe('applyAlert', () => {
  it('puts the newest first and ignores duplicates', () => {
    const list = applyAlert(applyAlert(undefined, alert('a')), alert('b'));
    expect(list.map((a) => a.eventId)).toEqual(['b', 'a']);
    expect(applyAlert(list, alert('a'))).toBe(list);
  });

  it('caps the list', () => {
    let list: AlertEvent[] = [];
    for (let i = 0; i < MAX_ALERTS + 20; i++) list = applyAlert(list, alert(String(i)));
    expect(list).toHaveLength(MAX_ALERTS);
    expect(list[0]?.eventId).toBe(String(MAX_ALERTS + 19));
  });
});
