'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listExercises } from './client';
import type { ExerciseFilters } from './model';

/** Keeps showing the previous results while a new filter combination loads. */
export function useExercises(query: ExerciseFilters) {
  return useQuery({
    queryKey: ['exercises', 'list', query],
    queryFn: () => listExercises(query),
    placeholderData: keepPreviousData,
  });
}
