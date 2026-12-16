import { http } from '@/lib/http/client';
import type {
  DemographicsResponse,
  DwellResponse,
  EntryExitParams,
  EntryExitResponse,
  FootfallResponse,
  OccupancyResponse,
  RangeParams,
} from '@/types/api.types';

const post = async <T>(metric: string, body: object, signal?: AbortSignal) =>
  (await http.post<T>(`/analytics/${metric}`, body, { signal })).data;

export const fetchFootfall = (p: RangeParams, signal?: AbortSignal) =>
  post<FootfallResponse>('footfall', p, signal);

export const fetchDwell = (p: RangeParams, signal?: AbortSignal) =>
  post<DwellResponse>('dwell', p, signal);

export const fetchOccupancy = (p: RangeParams, signal?: AbortSignal) =>
  post<OccupancyResponse>('occupancy', p, signal);

export const fetchDemographics = (p: RangeParams, signal?: AbortSignal) =>
  post<DemographicsResponse>('demographics', p, signal);

export const fetchEntryExit = (p: EntryExitParams, signal?: AbortSignal) =>
  post<EntryExitResponse>('entry-exit', p, signal);
