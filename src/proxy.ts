import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { isPublicPath, signInHref } from '@/config/site';
import { env } from '@/lib/env';

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (isPublicPath(pathname)) return NextResponse.next();

  const token = await getToken({ req, secret: env.NEXTAUTH_SECRET });
  if (token) return NextResponse.next();

  return NextResponse.redirect(new URL(signInHref(`${pathname}${search}`), req.url));
}

// Every page runs through the proxy (public pages are listed in config/site). Excluded: API routes
// (they authenticate themselves), Next internals, files with an extension (robots.txt, sitemap.xml,
// public assets) and the generated social-card image.
export const config = {
  matcher: ['/((?!api/|_next/|__nextjs|opengraph-image|.*\\..*).*)'],
};
