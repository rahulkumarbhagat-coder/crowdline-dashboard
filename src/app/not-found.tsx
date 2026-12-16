import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-sm text-center">
        <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">404</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Nothing on this floor</h1>
        <p className="mt-2 text-sm text-muted-foreground">The page you asked for doesn’t exist.</p>
        <Button asChild className="mt-6">
          <Link href="/">Back to the console</Link>
        </Button>
      </div>
    </main>
  );
}
