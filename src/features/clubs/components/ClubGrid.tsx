'use client';

import { Box } from '@mui/material';
import { MotionBox, fadeInUp, stagger } from '@/ui/motion';
import type { Club } from '@/features/clubs/model';
import { ClubCard } from '@/features/clubs/components/ClubCard';

export function ClubGrid({ clubs }: { clubs: Club[] }) {
  return (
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
  );
}
