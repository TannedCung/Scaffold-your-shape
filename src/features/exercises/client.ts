import { apiFetch } from '@/lib/fetcher';
import type { ExerciseList, ExerciseListQuery } from './model';

export const listExercises = ({ muscle, ...query }: ExerciseListQuery) =>
  apiFetch<ExerciseList>('/api/exercises', { query: { ...query, muscle: muscle?.join(',') } });
