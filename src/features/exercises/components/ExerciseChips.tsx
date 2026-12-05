'use client';

import { Chip } from '@mui/material';
import { alpha, getLuminance } from '@mui/material/styles';
import type { SvgIconComponent } from '@mui/icons-material';
import {
  DirectionsRunOutlined,
  FitnessCenterOutlined,
  SelfImprovementOutlined,
  Stars,
  TrendingUp,
  Whatshot,
} from '@mui/icons-material';
import { CATEGORY_COLORS, LEAF, PINE } from '@/constants/colors';
import type { ExerciseDifficulty, ExerciseType } from '../model';

interface Facet {
  label: string;
  Icon: SvgIconComponent;
  color: string;
}

export const EXERCISE_TYPE_UI: Record<ExerciseType, Facet> = {
  cardio: { label: 'Cardio', Icon: DirectionsRunOutlined, color: CATEGORY_COLORS.run },
  strength: { label: 'Strength', Icon: FitnessCenterOutlined, color: CATEGORY_COLORS.strength },
  flexibility: {
    label: 'Flexibility',
    Icon: SelfImprovementOutlined,
    color: CATEGORY_COLORS.yoga,
  },
};

/** One hue, light → dark, like the intensity ramp. */
export const DIFFICULTY_UI: Record<ExerciseDifficulty, Facet> = {
  beginner: { label: 'Beginner', Icon: Stars, color: LEAF[200] },
  intermediate: { label: 'Intermediate', Icon: TrendingUp, color: PINE[300] },
  advanced: { label: 'Advanced', Icon: Whatshot, color: PINE[700] },
};

export const FALLBACK_EXERCISE_IMAGE = '/images/workout-club.jpg';

type Variant = 'solid' | 'tinted';

function solid(color: string) {
  return {
    backgroundColor: color,
    color: getLuminance(color) > 0.23 ? 'text.primary' : 'common.white',
    fontWeight: 600,
  };
}

export function ExerciseTypeChip({ type, variant }: { type: ExerciseType; variant: Variant }) {
  const { label, Icon, color } = EXERCISE_TYPE_UI[type];
  if (variant === 'solid') return <Chip label={label} size="small" sx={solid(color)} />;
  return (
    <Chip
      icon={<Icon />}
      label={label}
      size="small"
      sx={{
        backgroundColor: alpha(color, 0.14),
        color: 'text.primary',
        fontWeight: 600,
        '&::before': {
          content: '""',
          width: 8,
          height: 8,
          borderRadius: '50%',
          marginLeft: '10px',
          backgroundColor: color,
        },
      }}
    />
  );
}

export function DifficultyChip({
  difficulty,
  variant,
}: {
  difficulty: ExerciseDifficulty;
  variant: Variant;
}) {
  const { label, color } = DIFFICULTY_UI[difficulty];
  return (
    <Chip
      label={label}
      size="small"
      sx={
        variant === 'solid'
          ? solid(color)
          : { backgroundColor: alpha(color, 0.33), color: 'text.primary', fontWeight: 600 }
      }
    />
  );
}
