import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { AlertEvent, LiveOccupancyEvent, LiveSiteSnapshot } from '@/types/live.types';

export const MAX_ALERTS = 200;
export const MAX_HISTORY = 90;

export interface LiveSiteState extends LiveSiteSnapshot {
  /** Recent site occupancy readings, oldest first, for the sparkline. */
  history: { ts: number; value: number }[];
}

/** Folds one `live_occupancy` event into that site's snapshot. Pure, for tests. */
export function applyOccupancy(
  prev: LiveSiteState | undefined,
  e: LiveOccupancyEvent
): LiveSiteState {
  const history = prev?.history ?? [];
  const last = history[history.length - 1];
  const nextHistory =
    last && last.value === e.siteOccupancy && e.ts - last.ts < 5_000
      ? history
      : [...history, { ts: e.ts, value: e.siteOccupancy }].slice(-MAX_HISTORY);

  return {
    siteId: e.siteId,
    updatedAt: e.ts,
    siteOccupancy: e.siteOccupancy,
    genderCount: e.genderCount,
    zones: { ...prev?.zones, [e.zoneId]: e.zoneOccupancy },
    history: nextHistory,
  };
}

/** Newest first, de-duplicated by eventId, capped so memory stays flat. */
export function applyAlert(prev: AlertEvent[] | undefined, e: AlertEvent): AlertEvent[] {
  const list = prev ?? [];
  if (list.some((a) => a.eventId === e.eventId)) return list;
  return [e, ...list].slice(0, MAX_ALERTS);
}

export function writeOccupancy(client: QueryClient, e: LiveOccupancyEvent) {
  client.setQueryData<LiveSiteState>(queryKeys.live.site(e.siteId), (prev) =>
    applyOccupancy(prev, e)
  );
}

export function writeAlert(client: QueryClient, e: AlertEvent) {
  client.setQueryData<AlertEvent[]>(queryKeys.live.alerts(), (prev) => applyAlert(prev, e));
}
