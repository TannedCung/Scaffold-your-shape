import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { Ratelimit } from '@upstash/ratelimit';
import { getRedis, resolveUpstashRedisCredentials } from '@/lib/redis';

let cachedRatelimit: Ratelimit | null = null;

function getMcpRatelimit(): Ratelimit | null {
  if (!resolveUpstashRedisCredentials()) {
    return null;
  }
  if (!cachedRatelimit) {
    cachedRatelimit = new Ratelimit({
      redis: getRedis(),
      limiter: Ratelimit.slidingWindow(10, '10 s'),
    });
  }
  return cachedRatelimit;
}

export async function mcpMiddleware(request: NextRequest) {
  if (!request.nextUrl.pathname.startsWith('/api/mcp')) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const limiter = getMcpRatelimit();
  if (limiter) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1';
    const { success, limit, reset, remaining } = await limiter.limit(`mcp_${ip}`);

    if (!success) {
      return NextResponse.json(
        {
          error: 'Too many requests',
          limit,
          reset,
          remaining,
        },
        { status: 429 },
      );
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', String(token.id));
  requestHeaders.set('x-user-email', typeof token.email === 'string' ? token.email : '');

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}
