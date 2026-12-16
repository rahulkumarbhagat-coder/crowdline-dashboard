import { ArrowDownRight, ArrowUpRight, LogIn, LogOut } from 'lucide-react';
import { formatTime } from '@/lib/time';
import { zoneDisplayName } from '@/lib/zones';
import { cn } from '@/lib/utils';
import type { AlertDirection, AlertEvent } from '@/types/live.types';
import { SEVERITY_BAR } from './SeverityTag';

const VERB: Record<AlertDirection, string> = {
  entry: 'arrived at',
  exit: 'left from',
  'zone-entry': 'moved into',
  'zone-exit': 'moved out of',
};

const SEVERITY_TEXT = {
  high: 'High security',
  medium: 'Medium security',
  low: 'Low security',
} as const;

const ICON: Record<AlertDirection, typeof LogIn> = {
  entry: LogIn,
  exit: LogOut,
  'zone-entry': ArrowDownRight,
  'zone-exit': ArrowUpRight,
};

interface AlertItemProps {
  alert: AlertEvent;
  timezone: string;
  showSite: boolean;
  fresh?: boolean;
}

export function AlertItem({ alert, timezone, showSite, fresh }: AlertItemProps) {
  const Icon = ICON[alert.direction] ?? LogIn;
  return (
    <li
      className={cn(
        'grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 rounded-md px-2 py-2.5',
        fresh && 'animate-row-in'
      )}
    >
      <span
        aria-hidden="true"
        className={cn('mt-1 w-[3px] self-stretch rounded-full', SEVERITY_BAR[alert.severity])}
      />
      <div className="min-w-0">
        <p className="text-sm leading-snug">
          <span className="font-medium">{alert.personName}</span>{' '}
          <span className="text-muted-foreground">{VERB[alert.direction] ?? 'was seen in'}</span>{' '}
          <span className="font-medium">{zoneDisplayName(alert.zoneName, alert.siteName)}</span>
        </p>
        <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Icon className="size-3" aria-hidden="true" />
          <span>{SEVERITY_TEXT[alert.severity]}</span>
          {showSite && (
            <>
              <span aria-hidden="true">·</span>
              <span className="truncate">{alert.siteName}</span>
            </>
          )}
        </p>
      </div>
      <time
        dateTime={new Date(alert.ts).toISOString()}
        className="pt-0.5 font-mono tabular text-xs text-muted-foreground"
      >
        {formatTime(alert.ts, timezone, true)}
      </time>
    </li>
  );
}
