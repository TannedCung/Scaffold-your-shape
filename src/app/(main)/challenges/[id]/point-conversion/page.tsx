import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { getSessionUser } from '@/lib/auth';
import { HttpError } from '@/lib/http';
import { assertChallengeEditor } from '@/features/challenges/server/ops';
import { ChallengePointRatesView } from '@/features/challenges/components/ChallengePointRatesView';
import { signInHref } from '@/config/site';

export const metadata: Metadata = { title: 'Challenge point rates' };

export default async function ChallengePointRatesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect(signInHref());
  if (!z.guid().safeParse(id).success) notFound();
  // Creator only: anyone else gets a 404 rather than an editor that fails on save.
  try {
    await assertChallengeEditor(user.id, id);
  } catch (error) {
    if (error instanceof HttpError) notFound();
    throw error;
  }
  return <ChallengePointRatesView challengeId={id} />;
}
