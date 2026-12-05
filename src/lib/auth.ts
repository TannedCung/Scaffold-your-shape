import 'server-only';
import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth';
import { encode, decode } from 'next-auth/jwt';
import GoogleProvider from 'next-auth/providers/google';
import { redirect } from 'next/navigation';
import { env } from '@/lib/env';
import { safeCallbackPath, signInHref, site } from '@/config/site';

export interface SessionUser {
  id: string;
  email: string;
  name: string | null;
  image: string | null;
}

/**
 * NextAuth configuration. Profile provisioning on sign-in is wired in
 * `app/api/auth/[...nextauth]/route.ts` so this module stays domain-free.
 */
export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      get clientId() {
        return env.GOOGLE_CLIENT_ID;
      },
      get clientSecret() {
        return env.GOOGLE_CLIENT_SECRET;
      },
    }),
  ],
  pages: { signIn: site.signInPath, signOut: '/', error: site.signInPath },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      return session;
    },
    async redirect({ url, baseUrl }) {
      const callback = url.startsWith(baseUrl)
        ? new URL(url).searchParams.get('callbackUrl')
        : null;
      return `${baseUrl}${safeCallbackPath(callback ?? url, baseUrl)}`;
    },
  },
  session: { strategy: 'jwt', maxAge: 30 * 24 * 60 * 60 },
  get secret() {
    return env.NEXTAUTH_SECRET;
  },
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  const user = session?.user;
  if (!user?.id || !user.email) return null;
  return { id: user.id, email: user.email, name: user.name ?? null, image: user.image ?? null };
}

/**
 * The signed-in user for a server page at `path`; otherwise redirects to sign-in and back. The
 * proxy already redirects anonymous visitors, so this mostly gives the page a typed user.
 */
export async function requirePageUser(path: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(signInHref(path));
  return user;
}

/**
 * Short-lived token bound to one user and one purpose (`audience`). It is encrypted with a key
 * derived from the NextAuth secret and the audience as salt, so it can never be read as a
 * session cookie or as a token for another purpose.
 */
export async function signUserToken(
  audience: string,
  userId: string,
  ttlSeconds: number,
): Promise<string> {
  return encode({
    token: { id: userId, sub: userId },
    secret: env.NEXTAUTH_SECRET,
    salt: audience,
    maxAge: ttlSeconds,
  });
}

/** The user id `signUserToken(audience, …)` was called with, or null if invalid, expired or for another audience. */
export async function verifyUserToken(audience: string, token: string): Promise<string | null> {
  try {
    const payload = await decode({ token, secret: env.NEXTAUTH_SECRET, salt: audience });
    return typeof payload?.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

const ASSISTANT_AUDIENCE = 'assistant';
const ASSISTANT_TOKEN_TTL_SECONDS = 15 * 60;

/** Credential the assistant service uses to act for one user (sent to Pili, required by /api/mcp). */
export const mintAssistantToken = (userId: string) =>
  signUserToken(ASSISTANT_AUDIENCE, userId, ASSISTANT_TOKEN_TTL_SECONDS);

export const verifyAssistantToken = (token: string) => verifyUserToken(ASSISTANT_AUDIENCE, token);
