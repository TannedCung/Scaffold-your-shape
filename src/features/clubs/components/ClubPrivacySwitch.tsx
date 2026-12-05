'use client';

import { Box, FormControlLabel, Switch, Typography } from '@mui/material';
import { Lock as LockIcon, Public as PublicIcon } from '@mui/icons-material';

/** Public/private toggle with the rule it implies (see clubs/server/policy). */
export function ClubPrivacySwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <FormControlLabel
      sx={{ m: 0, width: '100%', alignItems: 'center', gap: 1 }}
      control={
        <Switch
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
      }
      label={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {checked ? <LockIcon fontSize="small" /> : <PublicIcon fontSize="small" />}
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              {checked ? 'Private Club' : 'Public Club'}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              {checked
                ? 'Anyone can join; only members can see the member list'
                : 'Anyone can join and see the member list'}
            </Typography>
          </Box>
        </Box>
      }
    />
  );
}
