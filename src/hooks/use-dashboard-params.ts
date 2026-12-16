'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { isRangePreset, type RangePreset } from '@/lib/time';

/**
 * Site, range and log page live in the URL, so a view can be bookmarked,
 * shared, and survives a reload.
 */
export function useDashboardParams() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rangeParam = params.get('range');
  const range: RangePreset = isRangePreset(rangeParam) ? rangeParam : 'today';
  const siteId = params.get('site') ?? undefined;
  const page = Math.max(1, Number(params.get('page')) || 1);

  const update = useCallback(
    (patch: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === '') next.delete(key);
        else next.set(key, String(value));
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );

  return {
    range,
    siteId,
    page,
    setRange: (r: RangePreset) => update({ range: r === 'today' ? undefined : r, page: undefined }),
    setSite: (id: string) => update({ site: id, page: undefined }),
    setPage: (p: number) => update({ page: p === 1 ? undefined : p }),
  };
}
