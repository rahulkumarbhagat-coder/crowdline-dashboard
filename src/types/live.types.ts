import type { SecurityLevel } from './api.types';

/** `live_occupancy` Socket.IO event payload. */
export interface LiveOccupancyEvent {
  ts: number;
  siteId: string;
  siteOccupancy: number;
  zoneId: string;
  zoneOccupancy: number;
  genderCount: { male: number; female: number };
}

export type AlertDirection = 'entry' | 'exit' | 'zone-entry' | 'zone-exit';

/** `alert` Socket.IO event payload. */
export interface AlertEvent {
  ts: number;
  eventId: string;
  direction: AlertDirection;
  personId: string;
  personName: string;
  severity: SecurityLevel;
  zoneId: string;
  zoneName: string;
  siteId: string;
  siteName: string;
}

/** Live snapshot kept per site in the query cache. */
export interface LiveSiteSnapshot {
  siteId: string;
  updatedAt: number;
  siteOccupancy: number;
  genderCount: { male: number; female: number };
  zones: Record<string, number>;
}

export type ConnectionStatus = 'connecting' | 'live' | 'reconnecting' | 'offline';
