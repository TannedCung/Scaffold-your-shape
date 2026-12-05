'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import * as api from '@/features/points/client';
import type { PointRate, RateScope } from '@/features/points/model';

// Rate writes declare `domain: 'points'`; leaderboards, progress and stats depend on 'points'.

export function usePointRates(scope: RateScope, id: string) {
  return useQuery({
    queryKey: ['points', 'rates', scope, id],
    queryFn: () => api.getPointRates(scope, id),
  });
}

export function useSavePointRates(scope: RateScope, id: string) {
  return useMutation({
    mutationFn: (rates: PointRate[]) => api.savePointRates(scope, id, rates),
    meta: { domain: 'points' },
  });
}
