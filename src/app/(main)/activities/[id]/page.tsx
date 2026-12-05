import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth';
import { getActivity } from '@/features/activities/server/ops';
import { ActivityDetailView } from '@/features/activities/components/detail/ActivityDetailView';
import { globalPointsFor } from '@/features/points/server/activityPoints';
import { PointsChip } from '@/features/points/components/PointsChip';
import { paths, signInHref } from '@/config/site';

export const metadata: Metadata = {
  title: 'Activity Details',
  description: 'View activity details',
};

export default async function ActivityDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect(signInHref(paths.activity(id)));
  if (!z.guid().safeParse(id).success) notFound();
  const activity = await getActivity(user.id, id);
  if (!activity) notFound();
  const points = await globalPointsFor(activity);
  return <ActivityDetailView activity={activity} heroChips={<PointsChip points={points} />} />;
}
