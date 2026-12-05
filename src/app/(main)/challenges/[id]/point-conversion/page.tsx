import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth';
import { canEditChallengeById } from '@/features/challenges/server/ops';
import { ChallengePointRatesView } from '@/features/challenges/components/ChallengePointRatesView';
import { paths, signInHref } from '@/config/site';

export const metadata: Metadata = { title: 'Challenge point rates' };

export default async function ChallengePointRatesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();
  const user = await getSessionUser();
  if (!user) redirect(signInHref(paths.challengePointRates(id)));
  // Creator only: anyone else gets a 404 rather than an editor that fails on save.
  if (!(await canEditChallengeById(user.id, id))) notFound();
  return <ChallengePointRatesView challengeId={id} />;
}
