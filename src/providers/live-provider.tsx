'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { env } from '@/env';
import { useConnectionStore } from '@/lib/socket/connection-store';
import { writeAlert, writeOccupancy } from '@/lib/socket/live-cache';
import { fetchSocketToken } from '@/services/auth.service';
import type { AlertEvent, LiveOccupancyEvent } from '@/types/live.types';

/**
 * Owns the one Socket.IO connection for the session and writes what it hears
 * into the query cache. Components read live data through hooks, never from
 * the socket directly, so a reconnect or a remount never loses state.
 */
export function LiveProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const setStatus = useConnectionStore((s) => s.setStatus);

  useEffect(() => {
    const socket = io(env.NEXT_PUBLIC_SOCKET_URL, {
      transports: ['websocket'],
      // Asked for on every (re)connect, so a reconnect after a token refresh
      // uses the current token rather than the one from page load.
      auth: (cb) => {
        fetchSocketToken()
          .then((token) => cb({ token }))
          .catch(() => cb({}));
      },
      reconnectionDelay: 1_000,
      reconnectionDelayMax: 15_000,
    });

    // Occupancy events arrive in bursts; batch them into one cache write per frame.
    let pending: LiveOccupancyEvent[] = [];
    let frame = 0;
    const flush = () => {
      frame = 0;
      const batch = pending;
      pending = [];
      batch.forEach((e) => writeOccupancy(queryClient, e));
    };

    socket.on('connect', () => setStatus('live'));
    socket.on('disconnect', (reason) =>
      setStatus(reason === 'io client disconnect' ? 'offline' : 'reconnecting')
    );
    socket.on('connect_error', () => setStatus('reconnecting'));
    socket.io.on('reconnect_failed', () => setStatus('offline'));

    socket.on('live_occupancy', (e: LiveOccupancyEvent) => {
      pending.push(e);
      if (!frame) frame = requestAnimationFrame(flush);
    });
    socket.on('alert', (e: AlertEvent) => writeAlert(queryClient, e));

    return () => {
      cancelAnimationFrame(frame);
      socket.removeAllListeners();
      socket.io.removeAllListeners();
      socket.disconnect();
    };
  }, [queryClient, setStatus]);

  return children;
}
