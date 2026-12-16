'use client';

import { Button } from '@/components/ui/button';
import { useDashboardParams } from '@/hooks/use-dashboard-params';
import { useSites } from '@/hooks/use-sites';
import { findSite } from '@/lib/zones';
import { AlertsPanel } from './AlertsPanel';
import { AlertToaster } from './AlertToaster';
import { DemographicsPanel } from './DemographicsPanel';
import { EntryExitPanel } from './EntryExitPanel';
import { KpiBand } from './KpiBand';
import { OccupancyPanel } from './OccupancyPanel';
import { SiteHeader } from './SiteHeader';
import { TopBar } from './TopBar';
import { ZonesPanel } from './ZonesPanel';

export function Dashboard() {
  const { range, siteId, page, setRange, setSite, setPage } = useDashboardParams();
  const sites = useSites();
  const site = findSite(sites.data, siteId);

  return (
    <div className="flex min-h-dvh flex-col">
      <TopBar sites={sites.data} site={site} onSiteChange={setSite} />

      <main className="mx-auto flex w-full max-w-[100rem] flex-1 flex-col gap-6 px-4 pt-8 pb-16 sm:px-6 lg:gap-8 lg:px-10 lg:pt-10">
        {sites.isError ? (
          <div className="mx-auto flex max-w-sm flex-col items-center py-24 text-center">
            <h1 className="text-xl font-semibold tracking-tight">Couldn’t load your sites</h1>
            <p className="mt-2 text-sm text-muted-foreground">{sites.error.message}</p>
            <Button className="mt-6" onClick={() => sites.refetch()}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            <SiteHeader site={site} range={range} onRangeChange={setRange} />
            <KpiBand site={site} range={range} />
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
              <OccupancyPanel site={site} range={range} className="lg:col-span-8" />
              <ZonesPanel site={site} className="lg:col-span-4" />
              <DemographicsPanel site={site} range={range} className="lg:col-span-7" />
              <AlertsPanel site={site} className="lg:col-span-5" />
            </div>
            <EntryExitPanel site={site} range={range} page={page} onPageChange={setPage} />
          </>
        )}
      </main>

      <AlertToaster site={site} />
    </div>
  );
}
