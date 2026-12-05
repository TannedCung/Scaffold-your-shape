import type { Exercise, ExerciseType } from '@/features/exercises/model';

/** First matching slug keyword picks the stock photo for exercises without their own image. */
const SLUG_IMAGES: [RegExp, string][] = [
  [/run|treadmill/, '/images/running.jpg'],
  [/bike|cycling/, '/images/cycling.jpg'],
  [/row/, '/images/athlete-club.jpg'],
  [/bench|press/, '/images/gym-club.jpg'],
  [/deadlift/, '/images/fitness.jpg'],
  [/squat/, '/images/workout-club.jpg'],
  [/stretch|pose|mobility|foam/, '/images/yoga-club.jpg'],
];

const TYPE_IMAGES: Record<ExerciseType, string> = {
  flexibility: '/images/yoga-club.jpg',
  cardio: '/images/running-club.jpg',
  strength: '/images/workout-club.jpg',
};

/** The exercise's own image, else a stock photo chosen by slug keywords, then by type. */
export function exerciseImage(exercise: Pick<Exercise, 'slug' | 'type' | 'imageUrl'>): string {
  if (exercise.imageUrl) return exercise.imageUrl;
  const slug = exercise.slug.toLowerCase();
  return SLUG_IMAGES.find(([pattern]) => pattern.test(slug))?.[1] ?? TYPE_IMAGES[exercise.type];
}
