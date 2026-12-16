'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { LiveSiteState } from '@/lib/socket/live-cache';
import type { AlertEvent } from '@/types/live.types';

/**
 * Live data has no HTTP source: the socket writes it into the cache and these
 * hooks only subscribe. `enabled: false` keeps TanStack from trying to fetch.
 */
export function useLiveSite(siteId: string | undefined) {
  return useQuery<LiveSiteState>({
    queryKey: queryKeys.live.site(siteId ?? ''),
    queryFn: () => Promise.reject(new Error('live data is pushed, not fetched')),
    enabled: false,
    staleTime: Infinity,
    gcTime: Infinity,
  }).data;
}

export function useAlerts() {
  return (
    useQuery<AlertEvent[]>({
      queryKey: queryKeys.live.alerts(),
      queryFn: () => Promise.reject(new Error('alerts are pushed, not fetched')),
      enabled: false,
      staleTime: Infinity,
      gcTime: Infinity,
    }).data ?? []
  );
}
