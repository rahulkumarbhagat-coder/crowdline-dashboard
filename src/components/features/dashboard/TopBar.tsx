'use client';

import { Brand } from '@/components/layout/brand';
import type { Site } from '@/types/api.types';
import { ConnectionBadge } from './ConnectionBadge';
import { SitePicker } from './SitePicker';
import { UserMenu } from './UserMenu';

interface TopBarProps {
  sites: Site[] | undefined;
  site: Site | undefined;
  onSiteChange: (siteId: string) => void;
}

export function TopBar({ sites, site, onSiteChange }: TopBarProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md supports-backdrop-filter:bg-background/65">
      <div className="mx-auto flex w-full max-w-[100rem] flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 lg:px-10">
        <Brand />
        <span aria-hidden="true" className="hidden h-5 w-px bg-border-strong sm:block" />
        <SitePicker
          sites={sites}
          site={site}
          onChange={onSiteChange}
          className="order-last w-full sm:order-none sm:w-auto"
        />
        <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
          <ConnectionBadge />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
