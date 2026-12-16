'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { resolveRange, type RangePreset } from '@/lib/time';
import {
  fetchDemographics,
  fetchDwell,
  fetchEntryExit,
  fetchFootfall,
  fetchOccupancy,
} from '@/services/analytics.service';
import type { Site } from '@/types/api.types';

/**
 * The cache key holds the preset, not the timestamps: the bounds are resolved
 * when the request is made, so every refetch slides "now" forward without
 * producing a new cache entry on each render.
 */
function rangeQuery<T>(
  site: Site | undefined,
  range: RangePreset,
  metric: string,
  fetcher: (p: { siteId: string; fromUtc: number; toUtc: number }, s?: AbortSignal) => Promise<T>,
  refreshMs: number
) {
  return {
    queryKey: queryKeys.analytics.metric(site?.siteId ?? '', metric, range),
    queryFn: ({ signal }: { signal: AbortSignal }) =>
      fetcher({ siteId: site!.siteId, ...resolveRange(range, site!.timezone) }, signal),
    enabled: Boolean(site),
    staleTime: refreshMs / 2,
    refetchInterval: refreshMs,
    // Keep showing the last numbers while a new site or range loads.
    placeholderData: keepPreviousData,
  };
}

export const useFootfall = (site: Site | undefined, range: RangePreset) =>
  useQuery(rangeQuery(site, range, 'footfall', fetchFootfall, 30_000));

export const useDwell = (site: Site | undefined, range: RangePreset) =>
  useQuery(rangeQuery(site, range, 'dwell', fetchDwell, 60_000));

export const useOccupancy = (site: Site | undefined, range: RangePreset) =>
  useQuery(rangeQuery(site, range, 'occupancy', fetchOccupancy, 60_000));

export const useDemographics = (site: Site | undefined, range: RangePreset) =>
  useQuery(rangeQuery(site, range, 'demographics', fetchDemographics, 60_000));

export function useEntryExit(
  site: Site | undefined,
  range: RangePreset,
  page: number,
  pageSize: number
) {
  return useQuery({
    queryKey: queryKeys.analytics.entryExit(site?.siteId ?? '', range, page, pageSize),
    queryFn: ({ signal }) =>
      fetchEntryExit(
        {
          siteId: site!.siteId,
          ...resolveRange(range, site!.timezone),
          pageNumber: page,
          pageSize,
        },
        signal
      ),
    enabled: Boolean(site),
    staleTime: 10_000,
    // Only the first page follows the live edge; older pages hold still while read.
    refetchInterval: page === 1 ? 20_000 : false,
    placeholderData: keepPreviousData,
  });
}
