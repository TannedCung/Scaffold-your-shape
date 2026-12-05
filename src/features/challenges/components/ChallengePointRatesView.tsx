'use client';

import { Alert } from '@mui/material';
import { unitLabel } from '@/lib/units';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { DataState } from '@/ui/DataState';
import { POINTS_UNIT } from '@/features/points/scoring';
import { PointRatesEditor } from '@/features/points/components/PointRatesEditor';
import { PointRatesPanel } from '@/features/points/components/PointRatesPanel';
import {
  useChallenge,
  useChallengePointRates,
  useSetChallengePointRates,
} from '@/features/challenges/hooks';

/** Creator-only editor for the points a challenge awards per activity unit. */
export function ChallengePointRatesView({ challengeId }: { challengeId: string }) {
  const { showSuccess, showError } = useSnackbar();
  const challenge = useChallenge(challengeId);
  const rates = useChallengePointRates(challengeId);
  const save = useSetChallengePointRates(challengeId);

  return (
    <PointRatesPanel
      backHref={`/challenges/${challengeId}`}
      backLabel="Back to Challenge"
      title="Challenge Activity Point Conversion"
    >
      {challenge.data && challenge.data.unit !== POINTS_UNIT && (
        <Alert severity="info" sx={{ mb: 2 }}>
          This challenge counts {unitLabel(challenge.data.unit)}, so these rates only apply if you
          switch its unit to points.
        </Alert>
      )}
      <DataState query={rates}>
        {(overrides) => (
          <PointRatesEditor
            key={rates.dataUpdatedAt}
            rates={overrides}
            saving={save.isPending}
            onSave={(next) =>
              save.mutate(next, {
                onSuccess: () => showSuccess('Point rates saved'),
                onError: (e) => showError(e.message),
              })
            }
          />
        )}
      </DataState>
    </PointRatesPanel>
  );
}
