'use client';

import { useQuery } from '@tanstack/react-query';
import * as api from '@/features/stats/client';

// Stats derive from activities, challenges and clubs; writes in those features invalidate `statsKeys.all`.
export const statsKeys = {
  all: ['stats'] as const,
  dashboard: ['stats', 'dashboard'] as const,
  profile: ['stats', 'profile'] as const,
};

export function useDashboardStats() {
  return useQuery({ queryKey: statsKeys.dashboard, queryFn: api.getDashboardStats });
}

export function useProfileStats() {
  return useQuery({ queryKey: statsKeys.profile, queryFn: api.getProfileStats });
}
