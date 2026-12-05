// Public: the exercise library is reference content readable without signing in.
import { notFound, route } from '@/lib/http';
import { ExerciseSlugParams } from '@/features/exercises/model';
import { getExercise } from '@/features/exercises/server/repo';

export const GET = route({ auth: 'public', params: ExerciseSlugParams }, async ({ params }) => {
  const exercise = await getExercise(params.slug);
  if (!exercise) throw notFound('Exercise not found');
  return exercise;
});
