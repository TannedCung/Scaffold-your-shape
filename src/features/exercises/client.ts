import { apiFetch } from '@/lib/fetcher';
import type { ExerciseFilters, ExerciseList } from './model';

export const listExercises = ({ muscle, ...query }: ExerciseFilters) =>
  apiFetch<ExerciseList>('/api/exercises', { query: { ...query, muscle: muscle?.join(',') } });
