'use client';

import { useState } from 'react';
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha, darken } from '@mui/material/styles';
import { CloudDownload as ImportIcon } from '@mui/icons-material';
import { STRAVA_ORANGE } from '@/constants/colors';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { useStravaImport } from '@/features/strava/hooks';
import type { StravaImportResult } from '@/features/strava/model';

const PAGES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function summary({ fetched, created, updated }: StravaImportResult): string {
  if (fetched === 0) return 'No Strava activities found for these filters';
  return `Imported ${created} new ${created === 1 ? 'activity' : 'activities'} from Strava${
    updated ? ` (${updated} already imported, refreshed)` : ''
  }`;
}

/** "Import from Strava" button and its options dialog. */
export function StravaImportDialog() {
  const { showSuccess, showError } = useSnackbar();
  const importer = useStravaImport();
  const [open, setOpen] = useState(false);
  const [perPage, setPerPage] = useState(30);
  const [page, setPage] = useState(1);
  const [after, setAfter] = useState('');
  const [before, setBefore] = useState('');
  const busy = importer.isPending;

  const submit = () =>
    importer.mutate(
      { perPage, page, after: after || undefined, before: before || undefined },
      {
        onSuccess: (result) => {
          showSuccess(summary(result));
          setOpen(false);
        },
        onError: (error) => showError(error.message),
      },
    );

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<ImportIcon />}
        onClick={() => setOpen(true)}
        sx={{
          borderColor: STRAVA_ORANGE,
          color: STRAVA_ORANGE,
          '&:hover': { borderColor: STRAVA_ORANGE, bgcolor: alpha(STRAVA_ORANGE, 0.04) },
        }}
      >
        Import from Strava
      </Button>

      <Dialog open={open} onClose={busy ? undefined : () => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ bgcolor: STRAVA_ORANGE, color: 'common.white' }}>
          Import Activities from Strava
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Typography sx={{ my: 2 }}>
            Import your recent activities from Strava. Activities you already imported are
            refreshed, not duplicated.
          </Typography>
          <Stack spacing={3}>
            <div>
              <Typography variant="subtitle2" gutterBottom>
                Activities per page
              </Typography>
              <Slider
                value={perPage}
                onChange={(_, value) => setPerPage(value)}
                step={5}
                marks
                min={5}
                max={100}
                valueLabelDisplay="auto"
                disabled={busy}
                sx={{ color: STRAVA_ORANGE }}
              />
            </div>
            <TextField
              select
              label="Page"
              value={page}
              onChange={(e) => setPage(Number(e.target.value))}
              disabled={busy}
              helperText="For older activities, increase the page number"
              fullWidth
            >
              {PAGES.map((value) => (
                <MenuItem key={value} value={value}>
                  Page {value}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label="After date (optional)"
              type="date"
              value={after}
              onChange={(e) => setAfter(e.target.value)}
              disabled={busy}
              helperText="Only import activities after this date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Before date (optional)"
              type="date"
              value={before}
              onChange={(e) => setBefore(e.target.value)}
              disabled={busy}
              helperText="Only import activities before this date"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpen(false)} disabled={busy} sx={{ color: 'text.secondary' }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={submit}
            disabled={busy}
            startIcon={busy ? <CircularProgress size={20} color="inherit" /> : <ImportIcon />}
            sx={{ bgcolor: STRAVA_ORANGE, '&:hover': { bgcolor: darken(STRAVA_ORANGE, 0.1) } }}
          >
            {busy ? 'Importing...' : 'Import Activities'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
