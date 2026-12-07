import type { Metadata } from 'next';
import { ChallengesView } from '@/features/challenges/components/ChallengesView';

export const metadata: Metadata = { title: 'Challenges' };

export default function ChallengesPage() {
  return <ChallengesView />;
}
