import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { routes } from './constants/routes';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthRoute = pathname.startsWith(routes.login) || pathname.startsWith(routes.signup);
  const isProtectedRoute = pathname.startsWith(routes.dashboard) || pathname.startsWith(routes.adminDashboard);

  const betterAuthSession = request.cookies.get('better-auth.session_token');

  if (isAuthRoute && betterAuthSession) {
    return NextResponse.redirect(new URL(routes.dashboard, request.url));
  }

  if (isProtectedRoute && !betterAuthSession) {
    return NextResponse.redirect(new URL(routes.login, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
