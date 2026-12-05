import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth';
import { ensureProfile } from '@/features/profile/server/repo';

// Public by nature: this is the NextAuth sign-in/session endpoint.
const handler = NextAuth({
  ...authOptions,
  events: {
    async signIn({ user }) {
      if (user.email) {
        await ensureProfile({ id: user.id, email: user.email, name: user.name, image: user.image });
      }
    },
  },
});

export { handler as GET, handler as POST };
