'use client';

import {
  Box,
  Grid,
  InputAdornment,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import type { SvgIconComponent } from '@mui/icons-material';
import {
  EXERCISE_DIFFICULTIES,
  EXERCISE_TYPES,
  type ExerciseDifficulty,
  type ExerciseType,
} from '../model';
import type { MuscleGroupId } from '../muscles';
import { DIFFICULTY_UI, EXERCISE_TYPE_UI } from './ExerciseChips';
import { ActiveMuscleChips, MuscleFilterButton } from './MuscleFilter';

export interface ExerciseFilterState {
  search: string;
  type: ExerciseType | 'all';
  difficulty: ExerciseDifficulty | 'all';
  muscles: MuscleGroupId[];
}

interface ExerciseFilterBarProps {
  value: ExerciseFilterState;
  onChange: (value: ExerciseFilterState) => void;
}

const toggleGroupSx = {
  '& .MuiToggleButton-root': {
    borderRadius: '12px',
    py: 1.5,
    '&.Mui-selected': {
      backgroundColor: 'action.selected',
      color: 'primary.main',
      fontWeight: 600,
    },
  },
};

function FacetToggle<T extends string>({
  value,
  options,
  ui,
  allLabel,
  onChange,
}: {
  value: T | 'all';
  options: readonly T[];
  ui: Record<T, { label: string; Icon: SvgIconComponent }>;
  allLabel: string;
  onChange: (value: T | 'all') => void;
}) {
  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      onChange={(_, next: T | 'all' | null) => next && onChange(next)}
      fullWidth
      sx={toggleGroupSx}
    >
      <ToggleButton value="all">{allLabel}</ToggleButton>
      {options.map((option) => {
        const { label, Icon } = ui[option];
        return (
          <ToggleButton key={option} value={option}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Icon fontSize="small" />
              {label}
            </Box>
          </ToggleButton>
        );
      })}
    </ToggleButtonGroup>
  );
}

export function ExerciseFilterBar({ value, onChange }: ExerciseFilterBarProps) {
  const set =
    <K extends keyof ExerciseFilterState>(key: K) =>
    (next: ExerciseFilterState[K]) =>
      onChange({ ...value, [key]: next });

  return (
    <Box sx={{ mb: 4 }}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField
            fullWidth
            placeholder="Search exercises..."
            value={value.search}
            onChange={(e) => set('search')(e.target.value)}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '16px',
                '&:hover fieldset, &.Mui-focused fieldset': { borderColor: 'primary.main' },
              },
            }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'primary.main' }} />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <MuscleFilterButton value={value.muscles} onChange={set('muscles')} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <FacetToggle
            value={value.type}
            options={EXERCISE_TYPES}
            ui={EXERCISE_TYPE_UI}
            allLabel="All Types"
            onChange={set('type')}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <FacetToggle
            value={value.difficulty}
            options={EXERCISE_DIFFICULTIES}
            ui={DIFFICULTY_UI}
            allLabel="All Levels"
            onChange={set('difficulty')}
          />
        </Grid>
      </Grid>
      <ActiveMuscleChips value={value.muscles} onChange={set('muscles')} />
    </Box>
  );
}
