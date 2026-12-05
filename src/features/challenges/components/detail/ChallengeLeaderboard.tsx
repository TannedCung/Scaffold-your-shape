'use client';

import { useSession } from 'next-auth/react';
import { DataState } from '@/ui/DataState';
import { Leaderboard } from '@/features/points/components/Leaderboard';
import type { Challenge } from '@/features/challenges/model';
import { useChallengeLeaderboard } from '@/features/challenges/hooks';

export function ChallengeLeaderboard({ challenge }: { challenge: Challenge }) {
  const { data: session } = useSession();
  const standings = useChallengeLeaderboard(challenge.id);
  return (
    <DataState query={standings}>
      {(entries) => (
        <Leaderboard
          entries={entries}
          currentUserId={session?.user?.id}
          unit={challenge.unit}
          target={challenge.targetValue}
          emptyMessage="No participants yet — be the first to join!"
        />
      )}
    </DataState>
  );
}
