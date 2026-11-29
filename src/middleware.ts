import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_FILE = /\.(?:css|js|woff2?|jpg|jpeg|png|svg|ico|webp|json|txt)$/i;
const ALREADY_LOCALIZED = /^\/(en|zh)(?:\/|$)/;

/**
 * English lives at `/…`, Chinese at `/zh/…`. All routes are authored once under
 * `/[locale]`; this middleware rewrites the public URL into that segment.
 *
 * The rewrite is built from `request.url` (the host the client actually used),
 * not from `nextUrl`, and `/en/...` passes straight through. Without both guards
 * the standalone server proxies the rewrite to itself and loops on `/en/en/en…`.
 */
export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (PUBLIC_FILE.test(pathname) || pathname.startsWith('/_next') || pathname.startsWith('/api')) {
    return NextResponse.next();
  }

  if (ALREADY_LOCALIZED.test(pathname)) return NextResponse.next();

  const url = new URL(request.url);
  url.pathname = `/en${pathname === '/' ? '' : pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
