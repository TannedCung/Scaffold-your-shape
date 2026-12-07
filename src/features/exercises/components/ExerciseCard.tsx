'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Fade,
  Skeleton,
  Tooltip,
  Typography,
  Zoom,
} from '@mui/material';
import {
  LocalFireDepartmentOutlined as CaloriesIcon,
  PlayCircleOutlined as VideoIcon,
} from '@mui/icons-material';
import type { Exercise } from '../model';
import { muscleLabel } from '../muscles';
import { DifficultyChip, ExerciseTypeChip } from './ExerciseChips';
import { exerciseImage } from '@/features/exercises/images';
import { MuscleDiagram3D } from './MuscleDiagram3D';
import { paths } from '@/config/site';

const VISIBLE_MUSCLES = 3;

const muscleChipSx = {
  backgroundColor: 'action.selected',
  color: 'primary.main',
  fontWeight: 500,
  fontSize: '0.7rem',
  height: 24,
};

function MuscleTooltip({ muscles }: { muscles: string[] }) {
  return (
    <Box sx={{ p: 1 }}>
      <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold', textAlign: 'center' }}>
        Target Muscles
      </Typography>
      <MuscleDiagram3D muscles={muscles} />
    </Box>
  );
}

export function ExerciseCard({ exercise }: { exercise: Exercise }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const muscles = exercise.muscleGroups;

  return (
    <Fade in timeout={300}>
      <Tooltip
        title={muscles.length > 0 ? <MuscleTooltip muscles={muscles} /> : ''}
        arrow
        placement="right"
        slots={{ transition: Zoom }}
        slotProps={{
          tooltip: {
            sx: {
              bgcolor: 'background.paper',
              color: 'text.primary',
              boxShadow: 4,
              borderRadius: '12px',
              padding: 2,
              maxWidth: 'none',
              '& .MuiTooltip-arrow': { color: 'background.paper' },
            },
          },
          transition: { timeout: 200 },
        }}
      >
        <Box>
          <Link href={paths.exercise(exercise.slug)} style={{ textDecoration: 'none' }}>
            <Card
              sx={{
                borderRadius: '16px',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
                '&:hover': { transform: 'translateY(-4px)', boxShadow: 3 },
              }}
            >
              <Box sx={{ position: 'relative', overflow: 'hidden', bgcolor: 'brand.tint' }}>
                {!imageLoaded && <Skeleton variant="rectangular" height={200} />}
                <CardMedia
                  component="img"
                  height="200"
                  image={exerciseImage(exercise)}
                  alt={exercise.name}
                  onLoad={() => setImageLoaded(true)}
                  sx={{
                    display: imageLoaded ? 'block' : 'none',
                    objectFit: 'cover',
                    transition: 'transform 0.3s ease',
                    '&:hover': { transform: 'scale(1.05)' },
                  }}
                />
                <Box sx={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 1 }}>
                  {exercise.youtubeVideoId && (
                    <Chip
                      icon={<VideoIcon sx={{ color: 'inherit !important' }} />}
                      label="Video"
                      size="small"
                      sx={{
                        bgcolor: 'error.main',
                        color: 'error.contrastText',
                        fontWeight: 'bold',
                      }}
                    />
                  )}
                  {exercise.isFeatured && (
                    <Chip
                      label="Featured"
                      size="small"
                      sx={{
                        bgcolor: 'primary.main',
                        color: 'primary.contrastText',
                        fontWeight: 'bold',
                      }}
                    />
                  )}
                </Box>
              </Box>

              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                  {exercise.name}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: 'text.secondary',
                    mb: 2,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {exercise.description}
                </Typography>

                {muscles.length > 0 && (
                  <Box sx={{ mb: 2 }}>
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.secondary',
                        fontWeight: 'bold',
                        mb: 0.5,
                        display: 'block',
                      }}
                    >
                      Target Muscles:
                    </Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {muscles.slice(0, VISIBLE_MUSCLES).map((muscle) => (
                        <Chip
                          key={muscle}
                          label={muscleLabel(muscle)}
                          size="small"
                          sx={muscleChipSx}
                        />
                      ))}
                      {muscles.length > VISIBLE_MUSCLES && (
                        <Chip
                          label={`+${muscles.length - VISIBLE_MUSCLES}`}
                          size="small"
                          sx={muscleChipSx}
                        />
                      )}
                    </Box>
                  </Box>
                )}

                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                  <ExerciseTypeChip type={exercise.type} variant="tinted" />
                  <DifficultyChip difficulty={exercise.difficulty} variant="tinted" />
                </Box>

                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}
                >
                  {exercise.caloriesPerMinute !== null && (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <CaloriesIcon sx={{ fontSize: 16, color: 'warning.main' }} />
                      <Typography variant="caption">
                        {exercise.caloriesPerMinute} cal/min
                      </Typography>
                    </Box>
                  )}
                  {muscles.length > 0 && (
                    <>
                      <Typography variant="caption">•</Typography>
                      <Typography variant="caption">{muscles.length} muscle groups</Typography>
                    </>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Link>
        </Box>
      </Tooltip>
    </Fade>
  );
}
