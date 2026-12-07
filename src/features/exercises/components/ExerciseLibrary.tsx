'use client';

import { useEffect, useState } from 'react';
import { Box, Card, CardContent, Container, Grid, Skeleton, Typography } from '@mui/material';
import { DataState } from '@/ui/DataState';
import { useExercises } from '../hooks';
import type { Exercise, ExerciseList } from '../model';
import { ExerciseCard } from './ExerciseCard';
import { ExerciseFilterBar, type ExerciseFilterState } from './ExerciseFilterBar';

const SEARCH_DEBOUNCE_MS = 300;

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function ExerciseGrid({ title, exercises }: { title?: string; exercises: Exercise[] }) {
  if (exercises.length === 0) return null;
  return (
    <Box sx={{ mb: 4 }}>
      {title && (
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', mb: 2 }}>
          {title}
        </Typography>
      )}
      <Grid container spacing={3}>
        {exercises.map((exercise) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={exercise.id}>
            <ExerciseCard exercise={exercise} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

function ExerciseResults({ list }: { list: ExerciseList }) {
  const featured = list.items.filter((e) => e.isFeatured);
  const regular = list.items.filter((e) => !e.isFeatured);
  return (
    <>
      <ExerciseGrid title="Featured Exercises" exercises={featured} />
      <ExerciseGrid title={featured.length > 0 ? 'All Exercises' : undefined} exercises={regular} />
      {list.total > list.items.length && (
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
          Showing {list.items.length} of {list.total} exercises — refine your search to see more.
        </Typography>
      )}
    </>
  );
}

const loadingSkeleton = (
  <Grid container spacing={3}>
    {[1, 2, 3, 4, 5, 6].map((i) => (
      <Grid size={{ xs: 12, sm: 6, md: 4 }} key={i}>
        <Card sx={{ borderRadius: '16px' }}>
          <Skeleton variant="rectangular" height={200} />
          <CardContent>
            <Skeleton variant="text" height={32} />
            <Skeleton variant="text" height={20} />
            <Skeleton variant="text" height={20} width="60%" />
          </CardContent>
        </Card>
      </Grid>
    ))}
  </Grid>
);

const noResults = (
  <Box sx={{ textAlign: 'center', py: 8 }}>
    <Typography variant="h6" sx={{ color: 'text.secondary' }}>
      No exercises found
    </Typography>
    <Typography variant="body2" sx={{ color: 'text.secondary', mt: 1 }}>
      Try adjusting your filters or search term
    </Typography>
  </Box>
);

export function ExerciseLibrary() {
  const [filters, setFilters] = useState<ExerciseFilterState>({
    search: '',
    type: 'all',
    difficulty: 'all',
    muscles: [],
  });
  const search = useDebounced(filters.search.trim(), SEARCH_DEBOUNCE_MS);
  const query = useExercises({
    type: filters.type === 'all' ? undefined : filters.type,
    difficulty: filters.difficulty === 'all' ? undefined : filters.difficulty,
    muscle: filters.muscles,
    search,
  });

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
          Exercise Guide
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Discover comprehensive guides for cardio, strength training, and flexibility exercises
        </Typography>
      </Box>
      <ExerciseFilterBar value={filters} onChange={setFilters} />
      <DataState
        query={query}
        loading={loadingSkeleton}
        isEmpty={(list) => list.items.length === 0}
        empty={noResults}
      >
        {(list) => <ExerciseResults list={list} />}
      </DataState>
    </Container>
  );
}
