'use client';

import type { ReactNode } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Skeleton } from '@/components/ui/skeleton';
import { useDemographics, useDwell, useFootfall } from '@/hooks/use-analytics';
import { useLiveSite } from '@/hooks/use-live';
import { useNow } from '@/hooks/use-now';
import { formatInt, formatMinutes, percent } from '@/lib/format';
import { formatRelative, RANGE_LABELS, type RangePreset } from '@/lib/time';
import { cn } from '@/lib/utils';
import type { Site } from '@/types/api.types';
import { Eyebrow, InlineError } from './Panel';
import { Sparkline } from './Sparkline';

interface KpiBandProps {
  site: Site | undefined;
  range: RangePreset;
}

export function KpiBand({ site, range }: KpiBandProps) {
  return (
    <section
      aria-label="Key metrics"
      className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 xl:grid-cols-4"
    >
      <LiveOccupancyCell site={site} />
      <FootfallCell site={site} range={range} />
      <DwellCell site={site} range={range} />
      <GenderCell site={site} range={range} />
    </section>
  );
}

function Cell({ label, children, live }: { label: string; children: ReactNode; live?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 bg-surface p-5 lg:p-6">
      <div className="flex items-center gap-2">
        {live && (
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="absolute inset-0 animate-pulse-ring rounded-full bg-signal" />
            <span className="relative size-1.5 rounded-full bg-signal" />
          </span>
        )}
        <Eyebrow>{label}</Eyebrow>
      </div>
      {children}
    </div>
  );
}

const bigNumber =
  'text-[clamp(2.25rem,1.7rem+1.6vw,3.25rem)] leading-none font-semibold tracking-[-0.035em] tabular';

function LiveOccupancyCell({ site }: { site: Site | undefined }) {
  const live = useLiveSite(site?.siteId);
  const now = useNow();
  const history = live?.history ?? [];
  const first = history[0];
  const delta = live && first ? live.siteOccupancy - first.value : 0;
  const minutes = live && first ? Math.max(1, Math.round((live.updatedAt - first.ts) / 60_000)) : 0;

  return (
    <Cell label="Inside now" live>
      <div className="flex items-baseline gap-3">
        {live ? (
          <AnimatedNumber value={live.siteOccupancy} className={bigNumber} />
        ) : (
          <span className={cn(bigNumber, 'text-faint-foreground')}>—</span>
        )}
        {live && history.length > 1 && delta !== 0 && (
          <span
            className={cn(
              'font-mono tabular text-xs font-medium',
              delta > 0 ? 'text-signal' : 'text-sev-low'
            )}
          >
            {delta > 0 ? '+' : '−'}
            {Math.abs(delta)} in {minutes}m
          </span>
        )}
      </div>
      <Sparkline points={history} className="h-9 w-full" />
      <p className="text-[0.8125rem] text-muted-foreground">
        {live
          ? `People on site · updated ${now ? formatRelative(live.updatedAt, now) : ''}`
          : 'Waiting for the first live reading…'}
      </p>
    </Cell>
  );
}

function FootfallCell({ site, range }: KpiBandProps) {
  const q = useFootfall(site, range);
  const hours =
    site && q.data ? Math.max(1, (q.data.toUtc - q.data.fromUtc) / 3_600_000) : undefined;

  return (
    <Cell label="Footfall">
      {q.isError ? (
        <InlineError message={q.error.message} onRetry={() => q.refetch()} />
      ) : q.data ? (
        <>
          <AnimatedNumber value={q.data.footfall} className={bigNumber} />
          <p className="mt-auto text-[0.8125rem] text-muted-foreground">
            Entries {RANGE_LABELS[range].long}
            {hours && (
              <>
                {' '}
                · <span className="tabular">{formatInt(q.data.footfall / hours)}</span> an hour
              </>
            )}
          </p>
        </>
      ) : (
        <KpiSkeleton />
      )}
    </Cell>
  );
}

function DwellCell({ site, range }: KpiBandProps) {
  const q = useDwell(site, range);
  return (
    <Cell label="Average dwell">
      {q.isError ? (
        <InlineError message={q.error.message} onRetry={() => q.refetch()} />
      ) : q.data ? (
        <>
          <span className={bigNumber}>{formatMinutes(q.data.avgDwellMinutes)}</span>
          <p className="mt-auto text-[0.8125rem] text-muted-foreground">
            Per visit, from <span className="tabular">{formatInt(q.data.dwellRecords)}</span>{' '}
            completed visits
          </p>
        </>
      ) : (
        <KpiSkeleton />
      )}
    </Cell>
  );
}

function GenderCell({ site, range }: KpiBandProps) {
  const live = useLiveSite(site?.siteId);
  const demo = useDemographics(site, range);

  // Prefer the live head-count; fall back to the period's totals before it arrives.
  const totals = live
    ? live.genderCount
    : demo.data?.buckets.reduce(
        (acc, b) => ({ male: acc.male + b.male, female: acc.female + b.female }),
        { male: 0, female: 0 }
      );
  const total = totals ? totals.male + totals.female : 0;
  const malePct = totals ? percent(totals.male, total) : 0;
  const source = live ? 'Of people on site now' : `Of entries ${RANGE_LABELS[range].long}`;

  return (
    <Cell label="Visitor mix">
      {!totals ? (
        demo.isError ? (
          <InlineError message={demo.error.message} onRetry={() => demo.refetch()} />
        ) : (
          <KpiSkeleton />
        )
      ) : (
        <>
          <div className="flex items-baseline justify-between gap-4">
            <Split label="Male" pct={malePct} count={totals.male} swatch="bg-chart-1" />
            <Split
              label="Female"
              pct={total ? 100 - malePct : 0}
              count={totals.female}
              swatch="bg-chart-2"
              align="end"
            />
          </div>
          <div
            className="flex h-2 overflow-hidden rounded-full bg-surface-sunken"
            role="img"
            aria-label={`${malePct}% male, ${total ? 100 - malePct : 0}% female`}
          >
            <span
              className="bg-chart-1 transition-[width] duration-700"
              style={{ width: `${malePct}%` }}
            />
            <span className="flex-1 bg-chart-2" />
          </div>
          <p className="text-[0.8125rem] text-muted-foreground">{source}</p>
        </>
      )}
    </Cell>
  );
}

function Split(props: {
  label: string;
  pct: number;
  count: number;
  swatch: string;
  align?: 'end';
}) {
  return (
    <div className={cn('flex flex-col gap-1', props.align === 'end' && 'items-end text-right')}>
      <span className="tabular text-[clamp(1.75rem,1.4rem+1vw,2.25rem)] leading-none font-semibold tracking-[-0.03em]">
        {props.pct}
        <span className="text-[0.6em] font-medium text-muted-foreground">%</span>
      </span>
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <span aria-hidden="true" className={cn('size-2 rounded-[2px]', props.swatch)} />
        {props.label} · <span className="tabular">{formatInt(props.count)}</span>
      </span>
    </div>
  );
}

function KpiSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-3.5 w-4/5" />
    </div>
  );
}
