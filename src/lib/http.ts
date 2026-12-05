import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { z, type ZodType } from 'zod';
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
const unauthorized = () => new HttpError(401, 'Unauthorized');
export const forbidden = (message = 'Forbidden') => new HttpError(403, message);
export const notFound = (message = 'Not found') => new HttpError(404, message);
export const conflict = (message = 'Conflict') => new HttpError(409, message);

class InvalidInput extends HttpError {
  constructor(readonly issues: unknown) {
    super(400, 'Invalid request');
  }
}

/**
 * Parses client input, failing with a 400 that lists the issues. Only for input the client sent;
 * a ZodError from anything else (e.g. an upstream API's payload) stays a logged 500.
 */
export function parseInput<T>(schema: ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success) throw new InvalidInput(z.treeifyError(result.error));
  return result.data;
}

/** Return from a handler for a 201; plain values are sent as 200 JSON. */
export const created = (body: unknown) => NextResponse.json(body, { status: 201 });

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
      const params = spec.params ? parseInput(spec.params, await context.params) : (undefined as P);
      const query = spec.query
        ? parseInput(spec.query, Object.fromEntries(request.nextUrl.searchParams))
        : (undefined as Q);
      const body = spec.body ? parseInput(spec.body, await readBody(request)) : (undefined as B);
      const result = await handler({ user, params, query, body, request } as Context<A, P, Q, B>);
      if (result instanceof Response) return result;
      return NextResponse.json(result ?? null);
    } catch (error) {
      if (error instanceof HttpError) {
        return NextResponse.json(
          { error: error.message, ...(error instanceof InvalidInput && { issues: error.issues }) },
          { status: error.status },
        );
      }
      console.error(`${request.method} ${request.nextUrl.pathname} failed:`, error);
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  };
}
