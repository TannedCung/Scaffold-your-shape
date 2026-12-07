'use client';

import { useState } from 'react';
import { Box, Button, ButtonBase, Popover, Stack } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { EMOJI_CATEGORIES } from '@/features/assistant/components/emojis';

/** Popover with emoji by category; calls `onSelect` with the chosen emoji. */
export default function EmojiPicker({
  anchorEl,
  onClose,
  onSelect,
}: {
  anchorEl: HTMLElement | null;
  onClose: () => void;
  onSelect: (emoji: string) => void;
}) {
  const [category, setCategory] = useState(0);

  return (
    <Popover
      open={anchorEl !== null}
      anchorEl={anchorEl}
      onClose={onClose}
      anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      slotProps={{
        paper: {
          sx: (theme) => ({
            width: 320,
            maxHeight: 400,
            borderRadius: 2,
            boxShadow: theme.shadows[8],
            border: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          }),
        },
      }}
    >
      <Box sx={{ p: 2 }}>
        <Box sx={{ mb: 2, borderBottom: 1, borderColor: 'divider' }}>
          <Stack direction="row" spacing={1} sx={{ overflowX: 'auto', pb: 1 }}>
            {EMOJI_CATEGORIES.map((c, index) => (
              <Button
                key={c.name}
                size="small"
                variant={category === index ? 'contained' : 'text'}
                onClick={() => setCategory(index)}
                sx={{
                  minWidth: 'auto',
                  px: 2,
                  py: 0.5,
                  fontSize: '0.75rem',
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                {c.name}
              </Button>
            ))}
          </Stack>
        </Box>
        <Box
          sx={{
            maxHeight: 280,
            overflowY: 'auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 0.5,
          }}
        >
          {EMOJI_CATEGORIES[category].emojis.map((emoji) => (
            <ButtonBase
              key={emoji}
              onClick={() => onSelect(emoji)}
              sx={(theme) => ({
                width: '100%',
                height: 40,
                borderRadius: 1,
                fontSize: '1.5rem',
                transition: 'background-color 0.2s ease',
                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.06) },
                '&:active': { bgcolor: alpha(theme.palette.primary.main, 0.12) },
              })}
            >
              {emoji}
            </ButtonBase>
          ))}
        </Box>
      </Box>
    </Popover>
  );
}
