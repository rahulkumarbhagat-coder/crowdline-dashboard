import type { ReactNode } from 'react';
import { RotateCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PanelProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}

export function Panel({ title, description, actions, children, className, id }: PanelProps) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section
      aria-labelledby={headingId}
      className={cn('flex min-w-0 flex-col rounded-lg border bg-surface', className)}
    >
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-5 pt-5 pb-4">
        <div className="min-w-0">
          <h2 id={headingId} className="text-[0.9375rem] font-semibold tracking-[-0.01em]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-[0.8125rem] leading-snug text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {actions}
      </header>
      <div className="flex min-w-0 flex-1 flex-col px-5 pb-5">{children}</div>
    </section>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'font-mono text-[0.6875rem] font-medium tracking-[0.08em] text-muted-foreground uppercase',
        className
      )}
    >
      {children}
    </p>
  );
}

export function InlineError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-surface-sunken px-3 py-2.5 text-[0.8125rem] text-muted-foreground"
    >
      <span>{message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex cursor-pointer items-center gap-1 font-medium text-foreground underline-offset-4 hover:underline"
        >
          <RotateCw className="size-3" /> Retry
        </button>
      )}
    </div>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-md border border-dashed border-border-strong px-4 py-6 text-center text-[0.8125rem] text-muted-foreground">
      {children}
    </p>
  );
}
