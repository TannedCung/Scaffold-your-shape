'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentProfile, updateCurrentProfile } from '@/features/profile/client';

const profileKeys = {
  current: ['profile', 'current'] as const,
};

export function useCurrentProfile() {
  return useQuery({
    queryKey: profileKeys.current,
    queryFn: getCurrentProfile,
    // `stravaConnected` is part of the profile.
    meta: { dependsOn: ['strava'] },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCurrentProfile,
    meta: { domain: 'profile' },
    onSuccess: (profile) => queryClient.setQueryData(profileKeys.current, profile),
  });
}
