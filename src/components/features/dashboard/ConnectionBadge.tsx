'use client';

import { useConnectionStore } from '@/lib/socket/connection-store';
import { cn } from '@/lib/utils';
import type { ConnectionStatus } from '@/types/live.types';

const COPY: Record<ConnectionStatus, { label: string; hint: string; dot: string }> = {
  connecting: { label: 'Connecting', hint: 'Opening the live feed', dot: 'bg-faint-foreground' },
  live: { label: 'Live', hint: 'Receiving live occupancy and alerts', dot: 'bg-positive' },
  reconnecting: {
    label: 'Reconnecting',
    hint: 'Live feed interrupted, retrying',
    dot: 'bg-sev-medium',
  },
  offline: { label: 'Offline', hint: 'Live feed unavailable', dot: 'bg-sev-high' },
};

export function ConnectionBadge() {
  const status = useConnectionStore((s) => s.status);
  const copy = COPY[status];

  return (
    <span
      role="status"
      title={copy.hint}
      className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[0.6875rem] font-medium tracking-[0.06em] text-muted-foreground uppercase"
    >
      <span className="relative flex size-2">
        {status === 'live' && (
          <span
            aria-hidden="true"
            className={cn('absolute inset-0 animate-pulse-ring rounded-full', copy.dot)}
          />
        )}
        <span aria-hidden="true" className={cn('relative size-2 rounded-full', copy.dot)} />
      </span>
      {copy.label}
      <span className="sr-only">: {copy.hint}</span>
    </span>
  );
}
