'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { listExercises } from './client';
import type { ExerciseListQuery } from './model';

export const exerciseKeys = {
  all: ['exercises'] as const,
  list: (query: ExerciseListQuery) => [...exerciseKeys.all, 'list', query] as const,
};

/** Keeps showing the previous results while a new filter combination loads. */
export function useExercises(query: ExerciseListQuery) {
  return useQuery({
    queryKey: exerciseKeys.list(query),
    queryFn: () => listExercises(query),
    placeholderData: keepPreviousData,
  });
}
