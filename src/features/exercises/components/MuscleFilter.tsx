'use client';

import { useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from '@mui/material';
import { ExpandMore as ExpandMoreIcon, FilterList as FilterIcon } from '@mui/icons-material';
import { MUSCLE_GROUPS, type MuscleGroupId } from '../muscles';
import { MUSCLE_GROUP_ICONS } from './muscleGroupIcons';

interface MuscleFilterProps {
  value: MuscleGroupId[];
  onChange: (value: MuscleGroupId[]) => void;
}

const toggle = (value: MuscleGroupId[], id: MuscleGroupId) =>
  value.includes(id) ? value.filter((v) => v !== id) : [...value, id];

export function MuscleFilterButton({ value, onChange }: MuscleFilterProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const active = value.length > 0;

  return (
    <>
      <Button
        fullWidth
        variant="outlined"
        onClick={(e) => setAnchor(e.currentTarget)}
        endIcon={<ExpandMoreIcon />}
        startIcon={<FilterIcon />}
        sx={{
          height: '56px',
          borderRadius: '16px',
          justifyContent: 'space-between',
          borderColor: active ? 'primary.main' : 'divider',
          color: active ? 'primary.main' : 'inherit',
          backgroundColor: active ? 'action.hover' : 'transparent',
          '&:hover': { borderColor: 'primary.main', backgroundColor: 'action.selected' },
        }}
      >
        <Typography>Target Muscles{active && ` (${value.length})`}</Typography>
      </Button>
      <Menu
        anchorEl={anchor}
        open={Boolean(anchor)}
        onClose={() => setAnchor(null)}
        slotProps={{ paper: { sx: { borderRadius: '12px', mt: 1, minWidth: 250 } } }}
      >
        {MUSCLE_GROUPS.map(({ id, label }) => {
          const Icon = MUSCLE_GROUP_ICONS[id];
          return (
            <MenuItem key={id} onClick={() => onChange(toggle(value, id))} sx={{ py: 1.5 }}>
              <Checkbox checked={value.includes(id)} sx={{ color: 'primary.main' }} />
              <ListItemIcon sx={{ color: 'primary.main', minWidth: 40 }}>
                <Icon />
              </ListItemIcon>
              <ListItemText primary={label} />
            </MenuItem>
          );
        })}
        {active && <Divider />}
        {active && (
          <MenuItem
            onClick={() => {
              onChange([]);
              setAnchor(null);
            }}
            sx={{ justifyContent: 'center', color: 'error.main' }}
          >
            Clear All
          </MenuItem>
        )}
      </Menu>
    </>
  );
}

export function ActiveMuscleChips({ value, onChange }: MuscleFilterProps) {
  if (value.length === 0) return null;
  return (
    <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', mr: 1 }}>
        Filtering by:
      </Typography>
      {MUSCLE_GROUPS.filter((g) => value.includes(g.id)).map(({ id, label }) => {
        const Icon = MUSCLE_GROUP_ICONS[id];
        return (
          <Chip
            key={id}
            label={label}
            icon={<Icon />}
            onDelete={() => onChange(toggle(value, id))}
            sx={{
              backgroundColor: 'action.selected',
              color: 'primary.main',
              '& .MuiChip-icon': { color: 'primary.main' },
              '& .MuiChip-deleteIcon': {
                color: 'primary.main',
                '&:hover': { color: 'primary.dark' },
              },
            }}
          />
        );
      })}
    </Box>
  );
}
