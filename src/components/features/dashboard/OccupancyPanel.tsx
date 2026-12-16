'use client';

import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { useOccupancy } from '@/hooks/use-analytics';
import { bucketLabel, peakOf, trimLeadingEmpty } from '@/lib/chart';
import { formatInt } from '@/lib/format';
import type { RangePreset } from '@/lib/time';
import type { Site } from '@/types/api.types';
import { axisTick, ChartTooltipBox, ChartTooltipRow } from './ChartTooltip';
import { EmptyNote, InlineError, Panel } from './Panel';

interface Props {
  site: Site | undefined;
  range: RangePreset;
  className?: string;
}

export function OccupancyPanel({ site, range, className }: Props) {
  const q = useOccupancy(site, range);
  const tz = site?.timezone ?? 'UTC';

  const rows = useMemo(
    () => trimLeadingEmpty(q.data?.buckets ?? [], (b) => b.avg === 0),
    [q.data?.buckets]
  );
  const peak = peakOf(rows, (r) => r.avg);
  const mean = rows.length ? rows.reduce((s, r) => s + r.avg, 0) / rows.length : 0;
  const hasData = rows.some((r) => r.avg > 0);

  return (
    <Panel
      id="occupancy"
      title="Occupancy"
      description="Average number of people inside, hour by hour"
      className={className}
      actions={
        hasData && peak ? (
          <dl className="flex gap-6 text-right">
            <Stat label="Peak" value={formatInt(peak.avg)} sub={bucketLabel(peak.utc, tz, range)} />
            <Stat label="Hourly mean" value={formatInt(mean)} />
          </dl>
        ) : null
      }
    >
      {q.isError ? (
        <InlineError message={q.error.message} onRetry={() => q.refetch()} />
      ) : !q.data ? (
        <Skeleton className="aspect-[16/10] w-full sm:aspect-[2/1] xl:aspect-[5/2]" />
      ) : !hasData ? (
        <EmptyNote>No one has been recorded on site in this period yet.</EmptyNote>
      ) : (
        <div
          className="aspect-[16/10] w-full sm:aspect-[2/1] xl:aspect-[5/2]"
          role="img"
          aria-label={`Hourly occupancy. Peak ${formatInt(peak?.avg)} people.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows} margin={{ top: 8, right: 4, bottom: 0, left: 4 }}>
              <defs>
                <linearGradient id="occ-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.18} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="utc"
                tickFormatter={(v: number) => bucketLabel(v, tz, range)}
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                minTickGap={28}
                tickMargin={10}
              />
              <YAxis
                orientation="right"
                tick={axisTick}
                tickLine={false}
                axisLine={false}
                width={36}
                allowDecimals={false}
              />
              <ReferenceLine
                y={mean}
                stroke="var(--faint-foreground)"
                strokeDasharray="3 4"
                ifOverflow="extendDomain"
              />
              <Tooltip
                cursor={{ stroke: 'var(--border-strong)' }}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                  if (!active || !row) return null;
                  return (
                    <ChartTooltipBox title={bucketLabel(row.utc, tz, range)}>
                      <ChartTooltipRow
                        swatch="var(--chart-1)"
                        label="Avg inside"
                        value={formatInt(row.avg)}
                      />
                    </ChartTooltipBox>
                  );
                }}
              />
              <Area
                type="monotone"
                dataKey="avg"
                stroke="var(--chart-1)"
                strokeWidth={1.75}
                fill="url(#occ-fill)"
                activeDot={{
                  r: 4,
                  fill: 'var(--signal)',
                  stroke: 'var(--surface)',
                  strokeWidth: 2,
                }}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col items-end">
      <dt className="font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="tabular text-lg leading-tight font-semibold tracking-tight">
        {value}
        {sub && (
          <span className="ml-1.5 font-mono text-xs font-normal text-muted-foreground">{sub}</span>
        )}
      </dd>
    </div>
  );
}
