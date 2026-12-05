import { notFound } from 'next/navigation';
import { ExerciseDetail } from '@/features/exercises/components/ExerciseDetail';
import { recordExerciseView } from '@/features/exercises/server/repo';

// Every render counts a view, so never serve this page from a cache.
export const dynamic = 'force-dynamic';

export default async function ExerciseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exercise = await recordExerciseView(slug);
  if (!exercise) notFound();
  return <ExerciseDetail exercise={exercise} />;
}
