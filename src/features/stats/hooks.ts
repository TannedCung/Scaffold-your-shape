'use client';

import { useQuery } from '@tanstack/react-query';
import * as api from '@/features/stats/client';

const statsKeys = {
  dashboard: ['stats', 'dashboard'] as const,
  profile: ['stats', 'profile'] as const,
};

export function useDashboardStats() {
  return useQuery({
    queryKey: statsKeys.dashboard,
    queryFn: api.getDashboardStats,
    // Challenge progress can be scored in points, so rate changes count too.
    meta: { dependsOn: ['activities', 'challenges', 'points'] },
  });
}

export function useProfileStats() {
  return useQuery({
    queryKey: statsKeys.profile,
    queryFn: api.getProfileStats,
    // Active challenges embed their creator's profile summary.
    meta: { dependsOn: ['activities', 'challenges', 'clubs', 'points', 'profile'] },
  });
}
