import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { ChallengeDetailView } from '@/features/challenges/components/detail/ChallengeDetailView';

export const metadata: Metadata = { title: 'Challenge' };

export default async function ChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.guid().safeParse(id).success) notFound();
  return <ChallengeDetailView challengeId={id} />;
}
