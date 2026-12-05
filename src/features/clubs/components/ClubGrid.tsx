'use client';

import type { ReactNode } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';
import { Box } from '@mui/material';
import { DataState } from '@/ui/DataState';
import { MotionBox, fadeInUp, stagger } from '@/ui/motion';
import type { Club } from '@/features/clubs/model';
import { ClubCard } from '@/features/clubs/components/ClubCard';

const matches = (club: Club, search: string) => {
  const term = search.trim().toLowerCase();
  return (
    !term || club.name.toLowerCase().includes(term) || club.description.toLowerCase().includes(term)
  );
};

/** Clubs matching `search` as a card grid, with `empty` when none match. */
export function ClubGrid({
  query,
  search,
  empty,
}: {
  query: UseQueryResult<Club[]>;
  search: string;
  empty: ReactNode;
}) {
  const filtered = { ...query, data: query.data?.filter((c) => matches(c, search)) };
  return (
    <DataState query={filtered} isEmpty={(clubs) => clubs.length === 0} empty={empty}>
      {(clubs) => (
        <MotionBox
          variants={stagger}
          initial="hidden"
          animate="visible"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gridAutoRows: '1fr',
            gap: 3,
            pb: 5,
          }}
        >
          {clubs.map((club) => (
            <MotionBox key={club.id} variants={fadeInUp} sx={{ display: 'flex' }}>
              <Box sx={{ flexGrow: 1 }}>
                <ClubCard club={club} />
              </Box>
            </MotionBox>
          ))}
        </MotionBox>
      )}
    </DataState>
  );
}
