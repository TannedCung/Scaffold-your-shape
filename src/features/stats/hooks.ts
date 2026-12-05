'use client';

import { useQuery } from '@tanstack/react-query';
import * as api from '@/features/stats/client';

// Stats derive from activities; activity and Strava-import mutations invalidate every query.
export const statsKeys = {
  dashboard: ['stats', 'dashboard'] as const,
  profile: ['stats', 'profile'] as const,
};

export function useDashboardStats() {
  return useQuery({ queryKey: statsKeys.dashboard, queryFn: api.getDashboardStats });
}

export function useProfileStats() {
  return useQuery({ queryKey: statsKeys.profile, queryFn: api.getProfileStats });
}
