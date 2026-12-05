import type { Metadata } from 'next';
import { ChallengePointRatesView } from '@/features/challenges/components/ChallengePointRatesView';

export const metadata: Metadata = { title: 'Challenge Point Rates' };

export default async function ChallengePointRatesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ChallengePointRatesView challengeId={id} />;
}
