import type { SecurityLevel, Site, Zone } from '@/types/api.types';

export const SECURITY_ORDER: Record<SecurityLevel, number> = { high: 0, medium: 1, low: 2 };

export const SECURITY_LABEL: Record<SecurityLevel, string> = {
  high: 'Restricted',
  medium: 'Controlled',
  low: 'Open',
};

/**
 * Zone names arrive as "<Site name> HIGH Zone". Inside a site's own view the
 * site prefix is noise, so strip it and tidy the casing: "High zone".
 */
export function zoneDisplayName(zoneName: string, siteName?: string) {
  let name = zoneName;
  if (siteName && name.toLowerCase().startsWith(siteName.toLowerCase())) {
    name = name.slice(siteName.length).trim();
  }
  if (!name) return zoneName;
  return name
    .split(/\s+/)
    .map((w, i) => (i === 0 ? w[0]!.toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()))
    .join(' ');
}

export function sortZones(zones: Zone[]) {
  return [...zones].sort(
    (a, b) => SECURITY_ORDER[a.securityLevel] - SECURITY_ORDER[b.securityLevel]
  );
}

export function findSite(sites: Site[] | undefined, siteId: string | undefined) {
  if (!sites?.length) return undefined;
  return sites.find((s) => s.siteId === siteId) ?? sites[0];
}
