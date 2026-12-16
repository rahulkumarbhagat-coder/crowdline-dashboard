import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6', className)} fill="none">
      <rect x="1" y="1" width="22" height="22" rx="5" className="fill-ink" />
      <path
        d="M5 14.5h3.2l1.6-5 2.6 8 2-5.5 1.2 2.5H19"
        className="stroke-ink-foreground"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <BrandMark />
      <span className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Crowdline</span>
    </span>
  );
}
