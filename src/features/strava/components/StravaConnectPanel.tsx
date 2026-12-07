'use client';

import Image from 'next/image';
import { Box, Button, CircularProgress, Stack, Tooltip, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { LinkOff as LinkOffIcon } from '@mui/icons-material';
import { STRAVA_ORANGE } from '@/ui/theme/tokens';
import { useSnackbar } from '@/ui/Snackbar';
import { DataState } from '@/ui/DataState';
import {
  useDisconnectStrava,
  useStravaConnectResult,
  useStravaStatus,
} from '@/features/strava/hooks';
import { STRAVA_CONNECT_PATH } from '@/features/strava/model';
import { StravaImportDialog } from '@/features/strava/components/StravaImportDialog';

const LOGO = { src: '/btn_strava_connect_with_white.svg', width: 200, height: 48 };

/** Connect / disconnect Strava, and import once connected. */
export function StravaConnectPanel() {
  useStravaConnectResult();
  const status = useStravaStatus();
  return (
    <DataState query={status} loading={<CircularProgress size={24} />}>
      {(s) => (s.connected ? <Connected /> : <ConnectButton />)}
    </DataState>
  );
}

function ConnectButton() {
  return (
    <Tooltip title="Connect your Strava account" arrow placement="top">
      <Box
        component="a"
        href={STRAVA_CONNECT_PATH}
        sx={{
          display: 'flex',
          boxShadow: 1,
          transition: 'transform 0.2s',
          '&:hover': { transform: 'scale(1.03)' },
        }}
      >
        <Image {...LOGO} alt="Connect with Strava" priority />
      </Box>
    </Tooltip>
  );
}

function Connected() {
  const { showSuccess, showError } = useSnackbar();
  const disconnect = useDisconnectStrava();
  return (
    <Stack spacing={2} sx={{ alignItems: 'center', width: '100%' }}>
      <Box sx={{ position: 'relative', display: 'flex', opacity: 0.6 }}>
        <Image {...LOGO} alt="Connected to Strava" />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="body2" sx={{ color: 'common.white', fontWeight: 600 }}>
            Connected
          </Typography>
        </Box>
      </Box>
      <Button
        variant="outlined"
        size="small"
        disabled={disconnect.isPending}
        startIcon={
          disconnect.isPending ? <CircularProgress size={16} color="inherit" /> : <LinkOffIcon />
        }
        onClick={() =>
          disconnect.mutate(undefined, {
            onSuccess: () => showSuccess('Disconnected from Strava'),
            onError: (error) => showError(error.message),
          })
        }
        sx={{
          borderColor: STRAVA_ORANGE,
          color: STRAVA_ORANGE,
          '&:hover': { borderColor: STRAVA_ORANGE, bgcolor: alpha(STRAVA_ORANGE, 0.04) },
        }}
      >
        Disconnect
      </Button>
      <StravaImportDialog />
    </Stack>
  );
}
