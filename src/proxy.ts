import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { isProtectedPath, signInHref } from '@/config/site';
import { env } from '@/lib/env';

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  if (!isProtectedPath(pathname)) return NextResponse.next();

  const token = await getToken({ req, secret: env.NEXTAUTH_SECRET });
  if (token) return NextResponse.next();

  return NextResponse.redirect(new URL(signInHref(`${pathname}${search}`), req.url));
}

// Next requires a static matcher; which pages need a session is decided by PROTECTED_PREFIXES in config/site.
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
};
