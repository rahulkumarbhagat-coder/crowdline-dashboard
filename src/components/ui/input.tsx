import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      className={cn(
        'w-full min-w-0 rounded-md border border-border-strong bg-surface px-3.5 py-2.5 text-[0.9375rem] text-foreground transition-[border-color,box-shadow] outline-none placeholder:text-faint-foreground',
        'focus-visible:border-ink focus-visible:ring-4 focus-visible:ring-ink/10 focus-visible:outline-none',
        'aria-invalid:border-sev-high aria-invalid:ring-4 aria-invalid:ring-sev-high/10',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    />
  );
}
