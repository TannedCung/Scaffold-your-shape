'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import ChallengeDetailPage from '@/components/challenges/ChallengeDetailPage';

export default function ChallengeDetailPageComponent() {
  const params = useParams();
  const challengeId = params?.id as string;

  return (
    <>
      <ChallengeDetailPage challengeId={challengeId} />
    </>
  );
}
