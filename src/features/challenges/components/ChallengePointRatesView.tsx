'use client';

import { Alert } from '@mui/material';
import { unitLabel } from '@/lib/units';
import { POINTS_UNIT } from '@/features/points/scoring';
import { PointRatesView } from '@/features/points/components/PointRatesView';
import { useChallenge } from '@/features/challenges/hooks';

/** The points a challenge awards per activity unit; editable when the server says `canEdit`. */
export function ChallengePointRatesView({ challengeId }: { challengeId: string }) {
  const challenge = useChallenge(challengeId);
  const unit = challenge.data?.unit;
  return (
    <PointRatesView
      scope="challenge"
      id={challengeId}
      notice={
        unit &&
        unit !== POINTS_UNIT && (
          <Alert severity="info" sx={{ mb: 2 }}>
            This challenge counts {unitLabel(unit)}, so these rates only apply if you switch its
            unit to points.
          </Alert>
        )
      }
    />
  );
}
