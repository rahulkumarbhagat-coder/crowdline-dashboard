import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { decodeToken, isExpired, SESSION_COOKIE } from '@/lib/api/session';
import { SessionProvider } from '@/providers/session-provider';
import { LiveProvider } from '@/providers/live-provider';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const user = token ? decodeToken(token) : null;
  if (!user || isExpired(user)) redirect('/login?expired=1');

  return (
    <SessionProvider user={user}>
      <LiveProvider>{children}</LiveProvider>
    </SessionProvider>
  );
}
