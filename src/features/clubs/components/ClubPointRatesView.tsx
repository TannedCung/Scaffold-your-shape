'use client';

import { Alert } from '@mui/material';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { DataState } from '@/ui/DataState';
import { PointRatesEditor } from '@/features/points/components/PointRatesEditor';
import { PointRatesPanel } from '@/features/points/components/PointRatesPanel';
import { useClub, useClubPointRates, useSaveClubPointRates } from '@/features/clubs/hooks';

/** Club point-rate settings; managers edit, others see why they cannot. */
export function ClubPointRatesView({ clubId }: { clubId: string }) {
  const { showSuccess, showError } = useSnackbar();
  const club = useClub(clubId);
  const rates = useClubPointRates(clubId);
  const save = useSaveClubPointRates(clubId);

  return (
    <PointRatesPanel
      backHref={`/club/${clubId}`}
      backLabel="Back to Club"
      title="Club Activity Point Conversion"
    >
      <DataState query={club}>
        {(c) =>
          c.canManage ? (
            <DataState query={rates}>
              {(current) => (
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
              )}
            </DataState>
          ) : (
            <Alert severity="info">Only the club creator or an admin can change point rates.</Alert>
          )
        }
      </DataState>
    </PointRatesPanel>
  );
}
