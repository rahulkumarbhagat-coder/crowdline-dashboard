'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { logout } from '@/services/auth.service';
import type { SessionUser } from '@/types/api.types';

const SessionContext = createContext<SessionUser | null>(null);

export function SessionProvider({ user, children }: { user: SessionUser; children: ReactNode }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  // The upstream token can't be refreshed, so end the session the moment it
  // expires instead of waiting for the next request to fail.
  useEffect(() => {
    const ms = user.exp * 1000 - Date.now();
    const timer = window.setTimeout(
      async () => {
        await logout().catch(() => undefined);
        queryClient.clear();
        const next = window.location.pathname + window.location.search;
        router.replace(`/login?expired=1&next=${encodeURIComponent(next)}`);
      },
      Math.max(0, Math.min(ms, 2_147_000_000))
    );
    return () => window.clearTimeout(timer);
  }, [user.exp, queryClient, router]);

  return <SessionContext.Provider value={user}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const user = useContext(SessionContext);
  if (!user) throw new Error('useSession must be used inside SessionProvider');
  return user;
}
