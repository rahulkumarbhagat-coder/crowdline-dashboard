import 'server-only';
import { env } from '@/env';

export class UpstreamError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = 'UpstreamError';
  }
}

interface UpstreamOptions {
  method?: 'GET' | 'POST';
  token?: string;
  body?: unknown;
  /** Abort after this many ms so a hung upstream never holds a request open. */
  timeoutMs?: number;
}

/** Server-side call to the Crowd Management API. Never imported by client code. */
export async function upstream<T>(path: string, opts: UpstreamOptions = {}): Promise<T> {
  const { method = 'GET', token, body, timeoutMs = 10_000 } = opts;
  const res = await fetch(new URL(path, env.API_BASE_URL), {
    method,
    headers: {
      Accept: 'application/json',
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(timeoutMs),
  });

  const text = await res.text();
  const data: unknown = text ? safeJson(text) : null;

  if (!res.ok) {
    const message =
      (isRecord(data) && (data.errorMessage ?? data.message)) || res.statusText || 'Request failed';
    throw new UpstreamError(res.status, String(message));
  }
  return data as T;
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}
