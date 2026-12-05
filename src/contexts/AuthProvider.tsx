'use client';

import { SessionProvider } from 'next-auth/react';
import type { ReactNode } from 'react';

// next-auth/react ships without a 'use client' directive, so the root (server) layout
// needs this client boundary to mount SessionProvider.
export function NextAuthProvider({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
