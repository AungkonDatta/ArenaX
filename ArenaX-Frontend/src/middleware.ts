import { NextResponse, type NextRequest } from 'next/server';
import { decodeToken, HOME_BY_ROLE, TOKEN_COOKIE, USER_COOKIE } from './lib/session-config';
import type { Role } from './lib/types';

const ROLE_AREAS: { prefix: string; role: Role }[] = [
  { prefix: '/player', role: 'PLAYER' },
  { prefix: '/organizer', role: 'ORGANIZER' },
  { prefix: '/admin', role: 'ADMIN' },
];

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;
  const payload = decodeToken(token);

  if (pathname === '/login' || pathname === '/register') {
    if (payload) {
      return NextResponse.redirect(new URL(HOME_BY_ROLE[payload.role], request.url));
    }
    return NextResponse.next();
  }

  if (!payload) {
    const url = new URL('/login', request.url);
    url.searchParams.set('next', pathname + search);
    const response = NextResponse.redirect(url);
    if (token) {
      response.cookies.delete(TOKEN_COOKIE);
      response.cookies.delete(USER_COOKIE);
    }
    return response;
  }

  const area = ROLE_AREAS.find((item) => pathname.startsWith(item.prefix));
  if (area && area.role !== payload.role) {
    return NextResponse.redirect(new URL(HOME_BY_ROLE[payload.role], request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/player/:path*', '/organizer/:path*', '/admin/:path*', '/profile', '/login', '/register'],
};
