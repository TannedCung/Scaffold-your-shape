'use client';

import NextLink from 'next/link';
import { Alert, Button, Container, Paper, Typography } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { unitLabel } from '@/lib/units';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { DataState } from '@/ui/DataState';
import { POINTS_UNIT } from '@/features/points/scoring';
import { PointRatesEditor } from '@/features/points/components/PointRatesEditor';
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
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Button
        component={NextLink}
        href={`/challenges/${challengeId}`}
        startIcon={<ArrowBackIcon />}
      >
        Back to challenge
      </Button>
      <Paper sx={{ p: 3, mt: 2 }}>
        <Typography variant="h5" sx={{ mb: 1, color: 'primary.main', fontWeight: 700 }}>
          Challenge point rates
        </Typography>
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
      </Paper>
    </Container>
  );
}
