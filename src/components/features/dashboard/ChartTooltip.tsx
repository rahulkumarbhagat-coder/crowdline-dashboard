import type { ReactNode } from 'react';

export function ChartTooltipBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-36 rounded-md border border-border-strong bg-surface px-3 py-2.5 text-xs shadow-[0_8px_24px_-8px_rgb(0_0_0/0.25)]">
      <p className="mb-1.5 font-mono text-muted-foreground">{title}</p>
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
}

export function ChartTooltipRow(props: { swatch: string; label: string; value: string }) {
  return (
    <p className="flex items-center gap-2">
      <span
        aria-hidden="true"
        className="size-2 rounded-[2px]"
        style={{ background: props.swatch }}
      />
      <span className="text-muted-foreground">{props.label}</span>
      <span className="ml-auto pl-4 tabular font-medium">{props.value}</span>
    </p>
  );
}

export const axisTick = {
  fill: 'var(--faint-foreground)',
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
};
