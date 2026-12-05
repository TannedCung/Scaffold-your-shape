'use client';

import Link from 'next/link';
import { Breadcrumbs, Typography } from '@mui/material';
import { NavigateNext as NavigateNextIcon } from '@mui/icons-material';
import { DetailPageContent, DetailPageHeader, DetailPageLayout } from './DetailPageLayout';
import type { Exercise } from '../model';
import { ExerciseGuide } from './ExerciseGuide';
import { ExerciseHero } from './ExerciseHero';
import { ExerciseSidebar } from './ExerciseSidebar';

export function ExerciseDetail({ exercise }: { exercise: Exercise }) {
  return (
    <DetailPageLayout maxWidth="xl">
      <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mb: 2 }}>
        <Link href="/workouts/exercises" style={{ textDecoration: 'none' }}>
          <Typography
            variant="body2"
            sx={{ color: 'text.secondary', '&:hover': { color: 'primary.main' } }}
          >
            Exercises
          </Typography>
        </Link>
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 500 }}>
          {exercise.name}
        </Typography>
      </Breadcrumbs>
      <DetailPageHeader>
        <ExerciseHero exercise={exercise} />
      </DetailPageHeader>
      <DetailPageContent sidebar={<ExerciseSidebar exercise={exercise} />}>
        <ExerciseGuide exercise={exercise} />
      </DetailPageContent>
    </DetailPageLayout>
  );
}
