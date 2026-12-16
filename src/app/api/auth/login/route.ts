import { NextResponse, type NextRequest } from 'next/server';
import { decodeToken, SESSION_COOKIE } from '@/lib/api/session';
import { errorResponse, handleRouteError } from '@/lib/api/route-helpers';
import { upstream, UpstreamError } from '@/lib/api/upstream';
import { loginSchema } from '@/schemas/auth.schema';

export async function POST(request: NextRequest) {
  try {
    const input = loginSchema.parse(await request.json().catch(() => ({})));
    const { token } = await upstream<{ token: string }>('/api/auth/login', {
      method: 'POST',
      body: input,
    });
    const user = token ? decodeToken(token) : null;
    if (!token || !user) return errorResponse('Unexpected response from the sign-in service.', 502);

    const res = NextResponse.json({ user });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      // Cookie lives exactly as long as the token does.
      maxAge: Math.max(0, user.exp - Math.floor(Date.now() / 1000)),
    });
    return res;
  } catch (err) {
    if (err instanceof UpstreamError && err.status === 401) {
      return errorResponse('That email and password don’t match an account.', 401);
    }
    return handleRouteError(err);
  }
}
