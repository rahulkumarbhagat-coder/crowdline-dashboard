import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/api/session';

const LOGIN_ROUTE = '/login';
const HOME_ROUTE = '/';

/** Keeps signed-out visitors on /login and signed-in ones off it. */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const hasSession = Boolean(request.cookies.get(SESSION_COOKIE)?.value);
  const isLogin = pathname === LOGIN_ROUTE;

  if (!hasSession && !isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = LOGIN_ROUTE;
    url.search = '';
    const target = pathname + search;
    if (target !== HOME_ROUTE) url.searchParams.set('next', target);
    return NextResponse.redirect(url);
  }

  if (hasSession && isLogin) {
    const url = request.nextUrl.clone();
    url.pathname = safeNext(request.nextUrl.searchParams.get('next'));
    url.search = '';
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

/** Only same-site paths are allowed as a post-login destination. */
export function safeNext(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return HOME_ROUTE;
  return next;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|svg|jpg|webp)$).*)',
  ],
};
