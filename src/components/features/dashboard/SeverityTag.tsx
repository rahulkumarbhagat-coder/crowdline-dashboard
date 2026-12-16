import { SECURITY_LABEL } from '@/lib/zones';
import { cn } from '@/lib/utils';
import type { SecurityLevel } from '@/types/api.types';

const STYLES: Record<SecurityLevel, string> = {
  high: 'bg-sev-high-soft text-sev-high',
  medium: 'bg-sev-medium-soft text-sev-medium',
  low: 'bg-sev-low-soft text-sev-low',
};

export const SEVERITY_BAR: Record<SecurityLevel, string> = {
  high: 'bg-sev-high',
  medium: 'bg-sev-medium',
  low: 'bg-sev-low',
};

export function SeverityTag({ level, className }: { level: SecurityLevel; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-1.5 py-0.5 font-mono text-[0.6875rem] font-medium tracking-[0.04em] whitespace-nowrap uppercase',
        STYLES[level],
        className
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', SEVERITY_BAR[level])} />
      {SECURITY_LABEL[level]}
    </span>
  );
}
