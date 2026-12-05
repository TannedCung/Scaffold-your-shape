'use client';

import { useSession } from 'next-auth/react';
import type { Profile } from '@/types';
import { useProfile } from '@/contexts/EnsureProfile';

export interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
}

interface UserData {
  user: SessionUser | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
}

export function useUser(): UserData {
  const { data: session, status } = useSession();
  const { profile, loading: profileLoading, error: profileError } = useProfile();

  const user: SessionUser | null = session?.user?.id
    ? {
        id: session.user.id,
        email: session.user.email || '',
        name: session.user.name,
      }
    : null;

  return {
    user,
    profile,
    loading: status === 'loading' || profileLoading,
    error: profileError,
  };
}
