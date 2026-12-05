'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getCurrentProfile, updateCurrentProfile } from '@/features/profile/client';

export const profileKeys = {
  current: ['profile', 'current'] as const,
};

/** The signed-in user's profile. */
export function useCurrentProfile() {
  return useQuery({ queryKey: profileKeys.current, queryFn: getCurrentProfile });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateCurrentProfile,
    onSuccess: (profile) => queryClient.setQueryData(profileKeys.current, profile),
  });
}
