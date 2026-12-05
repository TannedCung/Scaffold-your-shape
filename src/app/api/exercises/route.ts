// Public: the exercise library is reference content readable without signing in.
import { route } from '@/lib/http';
import { ExerciseFilters } from '@/features/exercises/model';
import { listExercises } from '@/features/exercises/server/repo';

export const GET = route({ auth: 'public', query: ExerciseFilters }, ({ query }) =>
  listExercises(query),
);
