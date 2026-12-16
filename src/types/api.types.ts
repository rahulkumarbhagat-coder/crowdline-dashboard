/** Shapes returned by the upstream Crowd Management API (verified against staging). */

export type SecurityLevel = 'high' | 'medium' | 'low';

export interface Zone {
  zoneId: string;
  name: string;
  securityLevel: SecurityLevel;
}

export interface Site {
  siteId: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
  zones: Zone[];
}

export interface RangeParams {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallResponse extends RangeParams {
  footfall: number;
}

export interface DwellResponse extends RangeParams {
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  utc: number;
  local: string;
  avg: number;
}

export interface OccupancyResponse extends RangeParams {
  timezone: string;
  buckets: OccupancyBucket[];
}

export interface DemographicsBucket {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface DemographicsResponse extends RangeParams {
  timezone: string;
  buckets: DemographicsBucket[];
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  gender?: 'male' | 'female';
  zoneId: string;
  zoneName: string;
  severity: SecurityLevel;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
}

export interface EntryExitParams extends RangeParams {
  pageSize: number;
  pageNumber: number;
}

export interface EntryExitResponse {
  siteId: string;
  pageSize: number;
  pageNumber: number;
  totalRecords: number;
  totalPages: number;
  records: EntryExitRecord[];
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: string;
  /** Token expiry, epoch seconds. */
  exp: number;
}
