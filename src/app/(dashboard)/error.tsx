'use client';

import { Button } from '@/components/ui/button';

export default function DashboardError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-sm text-center">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">Error</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">The console failed to load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This is usually a brief network problem. Your session is still active.
        </p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
