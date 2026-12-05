'use client';

import { Alert, Box, Button, Paper, Typography } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import Link from 'next/link';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { DataState } from '@/ui/DataState';
import { PointRatesEditor } from '@/features/points/components/PointRatesEditor';
import { useClub, useClubPointRates, useSaveClubPointRates } from '@/features/clubs/hooks';

/** Club point-rate settings; managers edit, others see why they cannot. */
export function ClubPointRatesView({ clubId }: { clubId: string }) {
  const { showSuccess, showError } = useSnackbar();
  const club = useClub(clubId);
  const rates = useClubPointRates(clubId);
  const save = useSaveClubPointRates(clubId);

  return (
    <Paper sx={{ p: 3, maxWidth: 600, mx: 'auto', mt: 4 }}>
      <Button
        component={Link}
        href={`/club/${clubId}`}
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to club
      </Button>
      <Typography variant="h5" sx={{ mb: 2, color: 'primary.main', fontWeight: 700 }}>
        {club.data ? `${club.data.name}: ` : ''}Activity Point Conversion
      </Typography>
      <DataState query={club}>
        {(c) =>
          c.canManage ? (
            <DataState query={rates}>
              {(current) => (
                <Box>
                  <PointRatesEditor
                    rates={current}
                    saving={save.isPending}
                    onSave={(next) =>
                      save.mutate(next, {
                        onSuccess: () => showSuccess('Point rates saved'),
                        onError: (e) => showError(e.message),
                      })
                    }
                  />
                </Box>
              )}
            </DataState>
          ) : (
            <Alert severity="info">Only the club creator or an admin can change point rates.</Alert>
          )
        }
      </DataState>
    </Paper>
  );
}
