import type { Metadata } from 'next';
import { Suspense } from 'react';
import { FloorPlan } from '@/components/features/auth/FloorPlan';
import { LoginForm } from '@/components/features/auth/LoginForm';
import { Brand } from '@/components/layout/brand';

export const metadata: Metadata = { title: 'Sign in' };

export default function LoginPage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-ink text-ink-foreground lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <Brand className="[&_path]:stroke-ink [&_rect]:fill-ink-foreground [&_span]:text-ink-foreground" />
        <FloorPlan className="my-12 w-full max-w-xl self-center" />
        <div className="max-w-md">
          <p className="text-[clamp(1.75rem,1rem+1.6vw,2.5rem)] leading-[1.08] font-medium tracking-[-0.025em]">
            Know who is in the building, while they are still in it.
          </p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink-foreground/60">
            Footfall, dwell and zone occupancy for every site you run, with alerts the moment
            someone crosses into a restricted area.
          </p>
        </div>
      </aside>

      <section className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <Brand className="lg:invisible" />
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-[-0.025em]">
            Sign in
          </h1>
          <p className="mt-2 text-[0.9375rem] text-muted-foreground">
            Use your operator account to open the live console.
          </p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
        <p className="mx-auto w-full max-w-sm text-xs text-faint-foreground">
          Access is logged. Contact your site administrator if you’ve lost access.
        </p>
      </section>
    </main>
  );
}
