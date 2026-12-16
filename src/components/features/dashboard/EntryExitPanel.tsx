'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useEntryExit } from '@/hooks/use-analytics';
import { formatInt, formatMinutes, initials } from '@/lib/format';
import { formatDayTime, formatTime, RANGE_LABELS, type RangePreset } from '@/lib/time';
import { zoneDisplayName } from '@/lib/zones';
import { cn } from '@/lib/utils';
import type { EntryExitRecord, Site } from '@/types/api.types';
import { EmptyNote, InlineError, Panel } from './Panel';
import { SeverityTag } from './SeverityTag';

const PAGE_SIZE = 12;

interface Props {
  site: Site | undefined;
  range: RangePreset;
  page: number;
  onPageChange: (page: number) => void;
}

export function EntryExitPanel({ site, range, page, onPageChange }: Props) {
  const q = useEntryExit(site, range, page, PAGE_SIZE);
  const data = q.data;
  const totalPages = data?.totalPages ?? 1;
  const tz = site?.timezone ?? 'UTC';
  const time = (utc: number) =>
    range === '7d' ? formatDayTime(utc, tz) : formatTime(utc, tz, true);

  return (
    <Panel
      id="visits"
      title="Visit log"
      description={
        data
          ? `${formatInt(data.totalRecords)} visits ${RANGE_LABELS[range].long}, newest first`
          : 'Every entry and exit, newest first'
      }
      actions={
        data && data.totalPages > 1 ? (
          <Pager page={page} totalPages={totalPages} onChange={onPageChange} busy={q.isFetching} />
        ) : null
      }
    >
      {q.isError ? (
        <InlineError message={q.error.message} onRetry={() => q.refetch()} />
      ) : !data ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      ) : data.records.length === 0 ? (
        <EmptyNote>No visits recorded in this period.</EmptyNote>
      ) : (
        <div className={cn('transition-opacity', q.isPlaceholderData && 'opacity-60')}>
          {/* Table from md up */}
          <table className="hidden w-full text-left text-sm md:table">
            <caption className="sr-only">Visit log</caption>
            <thead>
              <tr className="border-b font-mono text-[0.6875rem] tracking-[0.06em] text-muted-foreground uppercase">
                <th scope="col" className="pr-4 pb-2.5 font-medium">
                  Visitor
                </th>
                <th scope="col" className="pr-4 pb-2.5 font-medium">
                  Zone
                </th>
                <th scope="col" className="pr-4 pb-2.5 font-medium">
                  Entered
                </th>
                <th scope="col" className="pr-4 pb-2.5 font-medium">
                  Left
                </th>
                <th scope="col" className="pb-2.5 text-right font-medium">
                  Dwell
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.records.map((r) => (
                <tr key={`${r.personId}-${r.entryUtc}`} className="hover:bg-surface-sunken/60">
                  <td className="py-3 pr-4">
                    <Person record={r} />
                  </td>
                  <td className="py-3 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{zoneDisplayName(r.zoneName, site?.name)}</span>
                      <SeverityTag level={r.severity} />
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-mono tabular text-xs text-muted-foreground">
                    {time(r.entryUtc)}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs">
                    {r.exitUtc ? (
                      <span className="tabular text-muted-foreground">{time(r.exitUtc)}</span>
                    ) : (
                      <StillInside />
                    )}
                  </td>
                  <td className="py-3 text-right tabular font-medium">
                    {r.dwellMinutes != null ? formatMinutes(r.dwellMinutes) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Stacked list on phones */}
          <ul className="-mx-1 flex flex-col divide-y md:hidden">
            {data.records.map((r) => (
              <li key={`${r.personId}-${r.entryUtc}`} className="flex flex-col gap-2 px-1 py-3.5">
                <div className="flex items-start justify-between gap-3">
                  <Person record={r} />
                  <span className="tabular text-sm font-medium">
                    {r.dwellMinutes != null ? formatMinutes(r.dwellMinutes) : <StillInside />}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted-foreground">
                  <SeverityTag level={r.severity} />
                  <span>{zoneDisplayName(r.zoneName, site?.name)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular">
                    {time(r.entryUtc)}
                    {r.exitUtc ? ` → ${time(r.exitUtc)}` : ''}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          {data.totalPages > 1 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-4 md:hidden">
              <Pager
                page={page}
                totalPages={totalPages}
                onChange={onPageChange}
                busy={q.isFetching}
              />
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}

function Person({ record }: { record: EntryExitRecord }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full border bg-surface-sunken text-[0.6875rem] font-semibold text-muted-foreground"
      >
        {initials(record.personName)}
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium">{record.personName}</p>
        {record.gender && (
          <p className="text-xs text-muted-foreground capitalize">{record.gender}</p>
        )}
      </div>
    </div>
  );
}

function StillInside() {
  return (
    <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-positive">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-positive" />
      Still inside
    </span>
  );
}

function Pager(props: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
  busy: boolean;
}) {
  const { page, totalPages, onChange } = props;
  return (
    <nav aria-label="Visit log pages" className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Newer visits"
      >
        <ChevronLeft />
      </Button>
      <span
        className="min-w-24 text-center font-mono tabular text-xs text-muted-foreground"
        aria-live="polite"
      >
        {formatInt(page)} / {formatInt(totalPages)}
      </span>
      <Button
        variant="outline"
        size="icon"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Older visits"
      >
        <ChevronRight />
      </Button>
    </nav>
  );
}
