'use client';

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { useDemographics } from '@/hooks/use-analytics';
import { bucketLabel, trimLeadingEmpty } from '@/lib/chart';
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

export function DemographicsPanel({ site, range, className }: Props) {
  const q = useDemographics(site, range);
  const tz = site?.timezone ?? 'UTC';
  const rows = useMemo(
    () => trimLeadingEmpty(q.data?.buckets ?? [], (b) => b.male + b.female === 0),
    [q.data?.buckets]
  );
  const hasData = rows.some((r) => r.male + r.female > 0);

  return (
    <Panel
      id="demographics"
      title="Who’s visiting"
      description="Male and female visitors per hour"
      className={className}
      actions={
        <ul className="flex gap-4 text-xs text-muted-foreground">
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-[2px] bg-chart-1" /> Male
          </li>
          <li className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-[2px] bg-chart-2" /> Female
          </li>
        </ul>
      }
    >
      {q.isError ? (
        <InlineError message={q.error.message} onRetry={() => q.refetch()} />
      ) : !q.data ? (
        <Skeleton className="aspect-[16/10] w-full sm:aspect-[2/1]" />
      ) : !hasData ? (
        <EmptyNote>No visitors recorded in this period yet.</EmptyNote>
      ) : (
        <div
          className="aspect-[16/10] w-full sm:aspect-[2/1]"
          role="img"
          aria-label="Hourly visitors split by gender"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={rows}
              margin={{ top: 8, right: 4, bottom: 0, left: 4 }}
              barCategoryGap="22%"
            >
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
              <Tooltip
                cursor={{ fill: 'var(--surface-sunken)' }}
                content={({ active, payload }) => {
                  const row = payload?.[0]?.payload as (typeof rows)[number] | undefined;
                  if (!active || !row) return null;
                  return (
                    <ChartTooltipBox title={bucketLabel(row.utc, tz, range)}>
                      <ChartTooltipRow
                        swatch="var(--chart-1)"
                        label="Male"
                        value={formatInt(row.male)}
                      />
                      <ChartTooltipRow
                        swatch="var(--chart-2)"
                        label="Female"
                        value={formatInt(row.female)}
                      />
                    </ChartTooltipBox>
                  );
                }}
              />
              <Bar dataKey="male" stackId="g" fill="var(--chart-1)" isAnimationActive={false} />
              <Bar
                dataKey="female"
                stackId="g"
                fill="var(--chart-2)"
                radius={[2, 2, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </Panel>
  );
}
