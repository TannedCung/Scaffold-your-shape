'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { getCurrentProfile, updateCurrentProfile } from '@/features/profile/client';

const profileKeys = {
  current: ['profile', 'current'] as const,
};

/** Pass `enabled: false` while nobody is signed in (the endpoint needs a session). */
export function useCurrentProfile({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: profileKeys.current,
    queryFn: getCurrentProfile,
    enabled,
    // `stravaConnected` is part of the profile.
    meta: { dependsOn: ['strava'] },
  });
}

export function useUpdateProfile() {
  return useMutation({ mutationFn: updateCurrentProfile, meta: { domain: 'profile' } });
}
