'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAlerts } from '@/hooks/use-live';
import { zoneDisplayName } from '@/lib/zones';
import type { Site } from '@/types/api.types';

const MIN_GAP_MS = 5_000;

/**
 * Raises a toast when someone moves into a high-security zone at the site being
 * watched. Rate-limited so a burst of movement doesn't bury the screen.
 */
export function AlertToaster({ site }: { site: Site | undefined }) {
  const alerts = useAlerts();
  const lastSeen = useRef<string | undefined>(undefined);
  const lastToast = useRef(0);

  useEffect(() => {
    const newest = alerts[0];
    if (!newest) return;
    const previous = lastSeen.current;
    lastSeen.current = newest.eventId;
    if (previous === undefined || !site) return;

    const fresh = [];
    for (const a of alerts) {
      if (a.eventId === previous) break;
      fresh.push(a);
    }
    const hit = fresh.find(
      (a) =>
        a.siteId === site.siteId &&
        a.severity === 'high' &&
        (a.direction === 'zone-entry' || a.direction === 'entry')
    );
    const now = Date.now();
    if (!hit || now - lastToast.current < MIN_GAP_MS) return;
    lastToast.current = now;

    toast.warning(`${hit.personName} entered ${zoneDisplayName(hit.zoneName, hit.siteName)}`, {
      id: 'high-zone',
      description: 'High-security area · check the alerts panel for details',
    });
  }, [alerts, site]);

  return null;
}
