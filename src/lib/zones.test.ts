import { describe, expect, it } from 'vitest';
import { findSite, sortZones, zoneDisplayName } from './zones';
import type { Site } from '@/types/api.types';

describe('zones', () => {
  it('strips the site prefix and tidies casing', () => {
    expect(zoneDisplayName('Dubai Mall HIGH Zone', 'Dubai Mall')).toBe('High zone');
    expect(zoneDisplayName('Dubai Mall HIGH Zone')).toBe('Dubai mall high zone');
  });

  it('orders zones by security level, most restricted first', () => {
    const zones = sortZones([
      { zoneId: 'l', name: 'L', securityLevel: 'low' },
      { zoneId: 'h', name: 'H', securityLevel: 'high' },
      { zoneId: 'm', name: 'M', securityLevel: 'medium' },
    ]);
    expect(zones.map((z) => z.zoneId)).toEqual(['h', 'm', 'l']);
  });

  it('falls back to the first site for an unknown id', () => {
    const sites = [{ siteId: 'a' }, { siteId: 'b' }] as Site[];
    expect(findSite(sites, 'b')?.siteId).toBe('b');
    expect(findSite(sites, 'zzz')?.siteId).toBe('a');
    expect(findSite(undefined, 'a')).toBeUndefined();
  });
});
