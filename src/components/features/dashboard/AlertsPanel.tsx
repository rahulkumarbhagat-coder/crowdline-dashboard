'use client';

import { ToggleGroup } from 'radix-ui';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAlerts } from '@/hooks/use-live';
import type { SecurityLevel, Site } from '@/types/api.types';
import type { AlertEvent } from '@/types/live.types';
import { AlertItem } from './AlertItem';
import { EmptyNote, Panel } from './Panel';

const PREVIEW = 6;
type Scope = 'site' | 'all';
type Level = SecurityLevel | 'any';

export function AlertsPanel({ site, className }: { site: Site | undefined; className?: string }) {
  const alerts = useAlerts();
  const [scope, setScope] = useState<Scope>('site');
  const [level, setLevel] = useState<Level>('any');
  // Alerts already in the cache when the panel mounts are history, not news.
  const [mountedAt] = useState(() => Date.now());

  const filtered = useMemo(
    () =>
      alerts.filter(
        (a) =>
          (scope === 'all' || a.siteId === site?.siteId) &&
          (level === 'any' || a.severity === level)
      ),
    [alerts, scope, level, site?.siteId]
  );

  const preview = filtered.slice(0, PREVIEW);
  const tz = site?.timezone ?? 'UTC';
  return (
    <Panel
      id="alerts"
      title="Alerts"
      description="Movement across monitored zones, as it happens"
      className={className}
      actions={
        <ToggleGroup.Root
          type="single"
          value={scope}
          onValueChange={(v) => v && setScope(v as Scope)}
          aria-label="Alert scope"
          className="inline-flex rounded-md border bg-surface-sunken p-0.5"
        >
          {(['site', 'all'] as const).map((s) => (
            <ToggleGroup.Item
              key={s}
              value={s}
              className="cursor-pointer rounded-[0.3rem] px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=on]:bg-surface data-[state=on]:text-foreground data-[state=on]:shadow-[0_0_0_1px_var(--border)]"
            >
              {s === 'site' ? 'This site' : 'All sites'}
            </ToggleGroup.Item>
          ))}
        </ToggleGroup.Root>
      }
    >
      <LevelFilter
        value={level}
        onChange={setLevel}
        alerts={alerts}
        scopeSiteId={scope === 'site' ? site?.siteId : undefined}
      />

      {preview.length === 0 ? (
        <div className="mt-3">
          <EmptyNote>
            Nothing yet. New alerts appear here the moment the live feed reports them.
          </EmptyNote>
        </div>
      ) : (
        <ol
          aria-live="polite"
          aria-relevant="additions"
          className="-mx-2 mt-2 flex flex-col divide-y"
        >
          {preview.map((a) => (
            <AlertItem
              key={a.eventId}
              alert={a}
              timezone={tz}
              showSite={scope === 'all'}
              fresh={a.ts >= mountedAt}
            />
          ))}
        </ol>
      )}

      {filtered.length > PREVIEW && (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm" className="mt-4 self-start">
              View all {filtered.length}
            </Button>
          </SheetTrigger>
          <SheetContent>
            <div className="border-b px-5 pt-5 pb-4">
              <SheetTitle className="text-base font-semibold">Alert history</SheetTitle>
              <SheetDescription className="mt-1 text-[0.8125rem] text-muted-foreground">
                {filtered.length} alerts since this console opened (most recent{' '}
                {Math.min(filtered.length, 200)} kept)
              </SheetDescription>
            </div>
            <ol className="flex-1 divide-y overflow-y-auto overscroll-contain px-3 py-2">
              {filtered.map((a) => (
                <AlertItem key={a.eventId} alert={a} timezone={tz} showSite={scope === 'all'} />
              ))}
            </ol>
          </SheetContent>
        </Sheet>
      )}
    </Panel>
  );
}

function LevelFilter(props: {
  value: Level;
  onChange: (l: Level) => void;
  alerts: AlertEvent[];
  scopeSiteId: string | undefined;
}) {
  const counts = useMemo(() => {
    const c = { any: 0, high: 0, medium: 0, low: 0 };
    for (const a of props.alerts) {
      if (props.scopeSiteId && a.siteId !== props.scopeSiteId) continue;
      c.any++;
      c[a.severity]++;
    }
    return c;
  }, [props.alerts, props.scopeSiteId]);

  const items: { value: Level; label: string }[] = [
    { value: 'any', label: 'All' },
    { value: 'high', label: 'High' },
    { value: 'medium', label: 'Medium' },
    { value: 'low', label: 'Low' },
  ];

  return (
    <ToggleGroup.Root
      type="single"
      value={props.value}
      onValueChange={(v) => v && props.onChange(v as Level)}
      aria-label="Filter by severity"
      className="flex flex-wrap gap-1.5"
    >
      {items.map((i) => (
        <ToggleGroup.Item
          key={i.value}
          value={i.value}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-border-strong data-[state=on]:border-ink data-[state=on]:text-foreground"
        >
          {i.label}
          <span className="font-mono tabular text-faint-foreground">{counts[i.value]}</span>
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  );
}
