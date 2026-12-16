import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { SESSION_COOKIE } from './session';
import { UpstreamError } from './upstream';

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export function errorResponse(message: string, status: number) {
  return NextResponse.json({ message }, { status });
}

/**
 * Maps any failure in a route handler to a consistent JSON error. The upstream
 * answers an expired token with 403, so 401 and 403 both end the session here,
 * which lets the client treat a single status (401) as "sign in again".
 */
export function handleRouteError(err: unknown) {
  if (err instanceof ZodError) {
    return errorResponse(err.issues[0]?.message ?? 'Invalid request', 400);
  }
  if (err instanceof UpstreamError) {
    if (err.status === 401 || err.status === 403) {
      const res = errorResponse('Your session has expired. Please sign in again.', 401);
      res.cookies.delete(SESSION_COOKIE);
      return res;
    }
    return errorResponse(err.message, err.status >= 500 ? 502 : err.status);
  }
  if (err instanceof DOMException && err.name === 'TimeoutError') {
    return errorResponse('The analytics service took too long to respond.', 504);
  }
  return errorResponse('Something went wrong. Please try again.', 500);
}
