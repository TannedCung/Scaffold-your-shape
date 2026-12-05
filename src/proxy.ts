import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { isProtectedPath, site } from '@/config/site';
import { env } from '@/lib/env';

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!isProtectedPath(pathname)) return NextResponse.next();

  const token = await getToken({ req, secret: env.NEXTAUTH_SECRET });
  if (token) return NextResponse.next();

  const signInUrl = new URL(site.signInPath, req.url);
  signInUrl.searchParams.set('callbackUrl', `${pathname}${search}`);
  return NextResponse.redirect(signInUrl);
}

// Next requires a static matcher; which pages need a session is decided by PROTECTED_PREFIXES above.
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
};
