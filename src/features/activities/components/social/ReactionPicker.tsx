'use client';

import { IconButton, Paper, Popper, Tooltip, Zoom } from '@mui/material';
import { REACTIONS, REACTION_TYPES, type ReactionType } from '@/features/activities/model';

/** Floating row of reaction emojis anchored to the like button. */
export function ReactionPicker({
  anchorEl,
  open,
  onPick,
  onMouseEnter,
  onMouseLeave,
}: {
  anchorEl: HTMLElement | null;
  open: boolean;
  onPick: (type: ReactionType) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <Popper open={open} anchorEl={anchorEl} placement="top" transition sx={{ zIndex: 'modal' }}>
      {({ TransitionProps }) => (
        <Zoom {...TransitionProps}>
          <Paper
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            elevation={6}
            sx={{ p: 0.5, borderRadius: 6, display: 'flex', gap: 0.5 }}
          >
            {REACTION_TYPES.map((type) => (
              <Tooltip key={type} title={REACTIONS[type].label} arrow>
                <IconButton
                  onClick={() => onPick(type)}
                  aria-label={REACTIONS[type].label}
                  sx={{
                    fontSize: '1.5em',
                    transition: 'transform 0.2s ease',
                    '&:hover': { transform: 'scale(1.3)', bgcolor: 'transparent' },
                  }}
                >
                  {REACTIONS[type].emoji}
                </IconButton>
              </Tooltip>
            ))}
          </Paper>
        </Zoom>
      )}
    </Popper>
  );
}
