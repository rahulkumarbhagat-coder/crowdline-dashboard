'use client';

import { MapPin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Site } from '@/types/api.types';

interface SitePickerProps {
  sites: Site[] | undefined;
  site: Site | undefined;
  onChange: (siteId: string) => void;
  className?: string;
}

export function SitePicker({ sites, site, onChange, className }: SitePickerProps) {
  if (!sites || !site) return <Skeleton className={cn('h-9 sm:w-56', className)} />;

  return (
    <Select value={site.siteId} onValueChange={onChange}>
      <SelectTrigger aria-label="Site" className={cn('sm:min-w-56', className)}>
        <MapPin className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate font-medium">
          <SelectValue />
        </span>
      </SelectTrigger>
      <SelectContent>
        {sites.map((s) => (
          <SelectItem key={s.siteId} value={s.siteId}>
            <span className="flex flex-col gap-0.5">
              <span className="font-medium">
                <SelectItemText>{s.name}</SelectItemText>
              </span>
              <span className="text-xs text-muted-foreground">
                {s.city}, {s.country} · {s.zones.length} zones
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
