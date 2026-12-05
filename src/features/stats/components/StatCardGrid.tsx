'use client';

import type { ReactNode } from 'react';
import { Box, Skeleton } from '@mui/material';
import { StatCard, type StatCardTone } from '@/features/stats/components/StatCard';

export interface StatCardItem {
  title: string;
  value: ReactNode;
  subtitle?: string;
  icon: ReactNode;
  tone: StatCardTone;
}

const GRID = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
  gap: 3,
} as const;

export function StatCardGrid({ cards }: { cards: StatCardItem[] }) {
  return (
    <Box sx={GRID}>
      {cards.map((card) => (
        <StatCard key={card.title} {...card} />
      ))}
    </Box>
  );
}

export function StatCardGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <Box sx={GRID}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} variant="rectangular" height={140} sx={{ borderRadius: 3 }} />
      ))}
    </Box>
  );
}
