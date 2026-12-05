import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { z, ZodError, type ZodType } from 'zod';
import { getSessionUser, verifyAssistantToken, type SessionUser } from '@/lib/auth';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export const badRequest = (message = 'Bad request') => new HttpError(400, message);
export const unauthorized = (message = 'Unauthorized') => new HttpError(401, message);
export const forbidden = (message = 'Forbidden') => new HttpError(403, message);
export const notFound = (message = 'Not found') => new HttpError(404, message);
export const conflict = (message = 'Conflict') => new HttpError(409, message);

/** Return from a handler to choose the status code; plain values are sent as 200 JSON. */
export class Reply {
  constructor(
    readonly body: unknown,
    readonly status: number,
  ) {}
}
export const created = (body: unknown) => new Reply(body, 201);

/**
 * - `user`: requires a signed-in session.
 * - `optional`: session user if present, else null.
 * - `public`: no session lookup.
 * - `assistant`: requires a Bearer assistant token (see `mintAssistantToken`).
 */
type AuthMode = 'user' | 'optional' | 'public' | 'assistant';
type UserOf<A extends AuthMode> = A extends 'user'
  ? SessionUser
  : A extends 'assistant'
    ? { id: string }
    : A extends 'optional'
      ? SessionUser | null
      : null;

interface Spec<A extends AuthMode, P, Q, B> {
  auth: A;
  params?: ZodType<P>;
  query?: ZodType<Q>;
  body?: ZodType<B>;
}

interface Context<A extends AuthMode, P, Q, B> {
  user: UserOf<A>;
  params: P;
  query: Q;
  body: B;
  request: NextRequest;
}

type RouteContext = { params: Promise<Record<string, string | string[]>> };

async function resolveUser(mode: AuthMode, request: NextRequest) {
  if (mode === 'public') return null;
  if (mode === 'assistant') {
    const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
    const userId = token ? await verifyAssistantToken(token) : null;
    if (!userId) throw unauthorized();
    return { id: userId };
  }
  const user = await getSessionUser();
  if (mode === 'user' && !user) throw unauthorized();
  return user;
}

async function readBody(request: NextRequest): Promise<unknown> {
  const text = await request.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    throw badRequest('Request body must be JSON');
  }
}

/** Wraps a route handler: auth, zod parsing of params/query/body, and error → status mapping. */
export function route<A extends AuthMode, P = undefined, Q = undefined, B = undefined>(
  spec: Spec<A, P, Q, B>,
  handler: (ctx: Context<A, P, Q, B>) => Promise<unknown>,
) {
  return async (request: NextRequest, context: RouteContext): Promise<Response> => {
    try {
      const user = await resolveUser(spec.auth, request);
      const params = spec.params ? spec.params.parse(await context.params) : (undefined as P);
      const query = spec.query
        ? spec.query.parse(Object.fromEntries(request.nextUrl.searchParams))
        : (undefined as Q);
      const body = spec.body ? spec.body.parse(await readBody(request)) : (undefined as B);
      const result = await handler({ user, params, query, body, request } as Context<A, P, Q, B>);
      if (result instanceof Response) return result;
      if (result instanceof Reply) return NextResponse.json(result.body, { status: result.status });
      return NextResponse.json(result ?? null);
    } catch (error) {
      if (error instanceof HttpError) {
        return NextResponse.json({ error: error.message }, { status: error.status });
      }
      if (error instanceof ZodError) {
        return NextResponse.json(
          { error: 'Invalid request', issues: z.treeifyError(error) },
          { status: 400 },
        );
      }
      console.error(`${request.method} ${request.nextUrl.pathname} failed:`, error);
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  };
}
