import type { RangePreset } from './time';

/** One place for every cache key, so invalidation can target a whole family. */
export const queryKeys = {
  sites: () => ['sites'] as const,
  analytics: {
    all: ['analytics'] as const,
    site: (siteId: string) => [...queryKeys.analytics.all, siteId] as const,
    metric: (siteId: string, metric: string, range: RangePreset) =>
      [...queryKeys.analytics.site(siteId), metric, range] as const,
    entryExit: (siteId: string, range: RangePreset, page: number, pageSize: number) =>
      [...queryKeys.analytics.site(siteId), 'entry-exit', range, { page, pageSize }] as const,
  },
  live: {
    all: ['live'] as const,
    site: (siteId: string) => [...queryKeys.live.all, 'site', siteId] as const,
    alerts: () => [...queryKeys.live.all, 'alerts'] as const,
  },
  socketToken: () => ['socket-token'] as const,
};
