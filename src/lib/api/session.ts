import type { SessionUser } from '@/types/api.types';

export const SESSION_COOKIE = 'cm_session';

/**
 * Reads the claims of a JWT without verifying it. The upstream API verifies the
 * signature on every call; this is only used to show who is signed in and to
 * know when the token expires.
 */
export function decodeToken(token: string): SessionUser | null {
  const part = token.split('.')[1];
  if (!part) return null;
  try {
    const json = JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as Record<
      string,
      unknown
    >;
    if (typeof json.exp !== 'number' || typeof json.email !== 'string') return null;
    return {
      id: String(json.sub ?? ''),
      name: typeof json.name === 'string' ? json.name : json.email,
      email: json.email,
      role: typeof json.role === 'string' ? json.role : 'user',
      exp: json.exp,
    };
  } catch {
    return null;
  }
}

export function isExpired(user: SessionUser, nowMs = Date.now()): boolean {
  return user.exp * 1000 <= nowMs;
}
