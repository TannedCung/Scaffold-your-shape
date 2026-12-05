import 'server-only';
import type { NextAuthOptions } from 'next-auth';
import { getServerSession } from 'next-auth';
import { encode, decode } from 'next-auth/jwt';
import GoogleProvider from 'next-auth/providers/google';
import { env } from '@/lib/env';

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
  pages: { signIn: '/sign-in', signOut: '/', error: '/sign-in' },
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
      if (url.startsWith('/')) return `${baseUrl}${url}`;
      if (url.startsWith(baseUrl)) {
        const callbackUrl = new URL(url).searchParams.get('callbackUrl');
        if (callbackUrl?.startsWith('/') || callbackUrl?.startsWith(baseUrl)) return callbackUrl;
        return url === baseUrl || url === `${baseUrl}/` ? `${baseUrl}/dashboard` : url;
      }
      return `${baseUrl}/dashboard`;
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

const ASSISTANT_TOKEN_TTL_SECONDS = 15 * 60;
const ASSISTANT_AUDIENCE = 'assistant';

/** Short-lived credential the assistant service uses to act for one user (sent to Pili, required by /api/mcp). */
export async function mintAssistantToken(userId: string): Promise<string> {
  return encode({
    token: { id: userId, sub: userId, aud: ASSISTANT_AUDIENCE },
    secret: env.NEXTAUTH_SECRET,
    maxAge: ASSISTANT_TOKEN_TTL_SECONDS,
  });
}

/** Returns the user id an assistant token was minted for, or null if it is invalid or expired. */
export async function verifyAssistantToken(token: string): Promise<string | null> {
  try {
    const payload = await decode({ token, secret: env.NEXTAUTH_SECRET });
    if (payload?.aud !== ASSISTANT_AUDIENCE || typeof payload.sub !== 'string') return null;
    return payload.sub;
  } catch {
    return null;
  }
}
