'use client';

import { AnimatedNumber } from '@/components/ui/animated-number';
import { Skeleton } from '@/components/ui/skeleton';
import { useLiveSite } from '@/hooks/use-live';
import { percent } from '@/lib/format';
import { sortZones, zoneDisplayName } from '@/lib/zones';
import { cn } from '@/lib/utils';
import type { Site } from '@/types/api.types';
import { Panel } from './Panel';
import { SEVERITY_BAR, SeverityTag } from './SeverityTag';

export function ZonesPanel({ site, className }: { site: Site | undefined; className?: string }) {
  const live = useLiveSite(site?.siteId);
  const zones = site ? sortZones(site.zones) : [];
  const total = live?.siteOccupancy ?? 0;

  return (
    <Panel
      id="zones"
      title="Zones right now"
      description="Live head-count in each zone"
      className={className}
    >
      {!site ? (
        <div className="flex flex-col gap-5">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (
        <ul className="mb-4 flex flex-col">
          {zones.map((z) => {
            const count = live?.zones[z.zoneId];
            const share = count != null ? percent(count, total) : 0;
            return (
              <li
                key={z.zoneId}
                className="flex flex-col gap-2.5 border-b py-4 first:pt-1 last:border-0 last:pb-0"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 flex-col items-start gap-1.5">
                    <span className="truncate text-sm font-medium">
                      {zoneDisplayName(z.name, site.name)}
                    </span>
                    <SeverityTag level={z.securityLevel} />
                  </div>
                  <div className="flex flex-col items-end">
                    {count != null ? (
                      <AnimatedNumber
                        value={count}
                        className="tabular text-[1.75rem] leading-none font-semibold tracking-[-0.03em]"
                      />
                    ) : (
                      <span className="text-[1.75rem] leading-none font-semibold text-faint-foreground">
                        —
                      </span>
                    )}
                    <span className="mt-1 tabular text-xs text-muted-foreground">
                      {count != null ? `${share}% of site` : 'no movement yet'}
                    </span>
                  </div>
                </div>
                <div
                  className="h-1 overflow-hidden rounded-full bg-surface-sunken"
                  aria-hidden="true"
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-[width] duration-700',
                      SEVERITY_BAR[z.securityLevel]
                    )}
                    style={{ width: `${share}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {site && (
        <p className="mt-auto flex items-baseline justify-between gap-4 border-t pt-4 text-xs text-muted-foreground">
          {live ? (
            <>
              <span>Whole site</span>
              <span className="font-mono tabular text-sm font-medium text-foreground">
                {live.siteOccupancy} inside
              </span>
            </>
          ) : (
            'Zone counts appear as soon as the live feed reports movement at this site.'
          )}
        </p>
      )}
    </Panel>
  );
}
