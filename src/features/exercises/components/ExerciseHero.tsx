'use client';

import { useState } from 'react';
import type { ReactNode } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { RepeatOutlined as RepsIcon, TimerOutlined as TimerIcon } from '@mui/icons-material';
import type { Exercise } from '../model';
import { DifficultyChip, ExerciseTypeChip } from './ExerciseChips';
import { exerciseImage } from '@/features/exercises/images';

function Stat({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'primary.main' }}>
      {icon}
      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
        {children}
      </Typography>
    </Stack>
  );
}

export function ExerciseHero({ exercise }: { exercise: Exercise }) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <Card sx={{ borderRadius: '12px', overflow: 'hidden', boxShadow: 1 }}>
      <Grid container spacing={0}>
        <Grid size={{ xs: 12, md: 5 }}>
          <Box sx={{ position: 'relative', height: { xs: 250, md: 350 } }}>
            {!imageLoaded && <Skeleton variant="rectangular" width="100%" height="100%" />}
            <CardMedia
              component="img"
              image={exerciseImage(exercise)}
              alt={exercise.name}
              onLoad={() => setImageLoaded(true)}
              sx={{ display: imageLoaded ? 'block' : 'none', height: '100%', objectFit: 'cover' }}
            />
          </Box>
        </Grid>
        <Grid size={{ xs: 12, md: 7 }}>
          <CardContent
            sx={{
              p: 3,
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'text.primary' }}>
              {exercise.name}
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <ExerciseTypeChip type={exercise.type} variant="solid" />
              <DifficultyChip difficulty={exercise.difficulty} variant="solid" />
              {exercise.defaultDuration !== null && (
                <Stat icon={<TimerIcon sx={{ fontSize: 18 }} />}>
                  {Math.floor(exercise.defaultDuration / 60)} min
                </Stat>
              )}
              {exercise.defaultSets !== null && exercise.defaultReps !== null && (
                <Stat icon={<RepsIcon sx={{ fontSize: 18 }} />}>
                  {exercise.defaultSets} × {exercise.defaultReps}
                </Stat>
              )}
            </Stack>
            {exercise.description && (
              <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                {exercise.description}
              </Typography>
            )}
          </CardContent>
        </Grid>
      </Grid>
    </Card>
  );
}
