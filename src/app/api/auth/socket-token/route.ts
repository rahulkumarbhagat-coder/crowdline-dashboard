import { NextResponse } from 'next/server';
import { errorResponse, getSessionToken } from '@/lib/api/route-helpers';

/**
 * The session token sits in an httpOnly cookie, out of reach of page scripts.
 * Socket.IO connects straight to the upstream server, so it needs the token in
 * its handshake: this hands it over on demand to same-origin code only.
 */
export async function GET() {
  const token = await getSessionToken();
  if (!token) return errorResponse('Not signed in', 401);
  return NextResponse.json({ token }, { headers: { 'Cache-Control': 'no-store' } });
}
