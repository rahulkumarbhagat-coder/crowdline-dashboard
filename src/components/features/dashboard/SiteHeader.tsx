'use client';

import { ToggleGroup } from 'radix-ui';
import { Skeleton } from '@/components/ui/skeleton';
import { useNow } from '@/hooks/use-now';
import { formatDate, formatOffset, formatTime, RANGE_LABELS, RANGE_PRESETS } from '@/lib/time';
import type { RangePreset } from '@/lib/time';
import type { Site } from '@/types/api.types';
import { Eyebrow } from './Panel';

interface SiteHeaderProps {
  site: Site | undefined;
  range: RangePreset;
  onRangeChange: (range: RangePreset) => void;
}

export function SiteHeader({ site, range, onRangeChange }: SiteHeaderProps) {
  const now = useNow();

  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
      <div className="min-w-0">
        {site ? (
          <>
            <Eyebrow>
              {site.city}, {site.country}
            </Eyebrow>
            <h1 className="mt-2 text-display font-semibold text-balance">{site.name}</h1>
            <p className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
              {now ? (
                <>
                  <span>{formatDate(now, site.timezone)}</span>
                  <span aria-hidden="true">·</span>
                  <time className="font-mono tabular text-foreground">
                    {formatTime(now, site.timezone, true)}
                  </time>
                  <span className="font-mono text-xs">{formatOffset(now, site.timezone)}</span>
                </>
              ) : (
                <Skeleton className="h-4 w-56" />
              )}
            </p>
          </>
        ) : (
          <div className="flex flex-col gap-3">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-14 w-[min(26rem,80vw)]" />
            <Skeleton className="h-4 w-56" />
          </div>
        )}
      </div>

      <ToggleGroup.Root
        type="single"
        value={range}
        onValueChange={(v) => v && onRangeChange(v as RangePreset)}
        aria-label="Time range"
        className="inline-flex rounded-md border bg-surface-sunken p-0.5"
      >
        {RANGE_PRESETS.map((p) => (
          <ToggleGroup.Item
            key={p}
            value={p}
            className="cursor-pointer rounded-[0.3rem] px-3.5 py-1.5 text-[0.8125rem] font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=on]:bg-surface data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--border)]"
          >
            {RANGE_LABELS[p].short}
          </ToggleGroup.Item>
        ))}
      </ToggleGroup.Root>
    </div>
  );
}
