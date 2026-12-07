'use client';

import type { ReactNode } from 'react';
import { Alert, Box, Paper, Typography } from '@mui/material';
import { BackButton } from '@/ui/BackButton';
import { useSnackbar } from '@/ui/Snackbar';
import { DataState } from '@/ui/DataState';
import { paths } from '@/config/site';
import type { RateScope } from '@/features/points/model';
import { usePointRates, useSavePointRates } from '@/features/points/hooks';
import { PointRatesEditor } from '@/features/points/components/PointRatesEditor';

const SCOPES = {
  club: { back: paths.club, backLabel: 'Back to Club', title: 'Club Activity Point Conversion' },
  challenge: {
    back: paths.challenge,
    backLabel: 'Back to Challenge',
    title: 'Challenge Activity Point Conversion',
  },
} satisfies Record<RateScope, { back: (id: string) => string; backLabel: string; title: string }>;

/** Point-rate settings page for a club or challenge; read-only unless the server says `canEdit`. */
export function PointRatesView({
  scope,
  id,
  notice,
}: {
  scope: RateScope;
  id: string;
  /** Shown above the table, e.g. why the rates do not apply yet. */
  notice?: ReactNode;
}) {
  const { showSuccess, showError } = useSnackbar();
  const rates = usePointRates(scope, id);
  const save = useSavePointRates(scope, id);
  const { back, backLabel, title } = SCOPES[scope];

  return (
    <Box sx={{ maxWidth: 680, mx: 'auto', mt: 2 }}>
      <BackButton href={back(id)} label={backLabel} sx={{ mb: 2 }} />
      <Paper sx={{ p: 3 }}>
        <Typography
          variant="h5"
          component="h1"
          sx={{ mb: 2, color: 'primary.main', fontWeight: 700 }}
        >
          {title}
        </Typography>
        {notice}
        <DataState query={rates}>
          {(settings) => (
            <>
              {!settings.canEdit && (
                <Alert severity="info" sx={{ mb: 2 }}>
                  You can view these rates but not change them.
                </Alert>
              )}
              <PointRatesEditor
                key={rates.dataUpdatedAt}
                settings={settings}
                saving={save.isPending}
                onSave={(next) =>
                  save.mutate(next, {
                    onSuccess: () => showSuccess('Point rates saved'),
                    onError: (e) => showError(e.message),
                  })
                }
              />
            </>
          )}
        </DataState>
      </Paper>
    </Box>
  );
}
