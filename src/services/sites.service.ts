import { http } from '@/lib/http/client';
import type { Site } from '@/types/api.types';

export async function fetchSites(signal?: AbortSignal) {
  const { data } = await http.get<Site[]>('/sites', { signal });
  return data;
}
