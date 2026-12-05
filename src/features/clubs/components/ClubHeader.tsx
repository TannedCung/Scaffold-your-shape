'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Box, IconButton, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ArrowBack as ArrowBackIcon, EmojiEvents as TrophyIcon } from '@mui/icons-material';
import { formatDate } from '@/ui/format';
import type { Club } from '@/features/clubs/model';
import { ClubCover } from '@/features/clubs/components/ClubCover';

/** Banner with the club's cover (slight parallax on scroll), name and creation date. */
export function ClubHeader({ club }: { club: Club }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const rect = ref.current?.getBoundingClientRect();
      if (rect && rect.bottom > 0 && rect.top < window.innerHeight) {
        setOffset(Math.min(Math.max(-rect.top / rect.height, 0), 1));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Box
      ref={ref}
      sx={(t) => ({
        width: '100%',
        aspectRatio: '21 / 9',
        minHeight: 180,
        maxHeight: 420,
        position: 'relative',
        bgcolor: 'brand.tint',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: { xs: 2, sm: 6 },
        mb: 4,
        borderRadius: 3,
        border: 1,
        borderColor: alpha(t.palette.primary.main, 0.1),
        overflow: 'hidden',
      })}
    >
      <IconButton
        onClick={() => router.back()}
        aria-label="Back"
        sx={(t) => ({
          position: 'absolute',
          top: 20,
          left: 20,
          zIndex: 3,
          color: 'primary.main',
          bgcolor: alpha(t.palette.primary.main, 0.1),
          '&:hover': { bgcolor: alpha(t.palette.primary.main, 0.2) },
        })}
      >
        <ArrowBackIcon />
      </IconButton>

      <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <ClubCover
          src={club.backgroundImageUrl}
          alt={`${club.name} cover`}
          height="120%"
          sx={{
            position: 'absolute',
            top: `-${offset * 10}%`,
            opacity: 0.22,
            filter: 'blur(1px) saturate(1.1)',
            transition: 'top 0.2s cubic-bezier(0.4,0,0.2,1)',
          }}
        />
        <Box
          sx={(t) => ({
            position: 'absolute',
            inset: 0,
            bgcolor: alpha(t.palette.primary.main, 0.13),
          })}
        />
      </Box>

      <Box sx={{ position: 'relative', zIndex: 2, width: '100%', textAlign: 'center', py: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{ color: 'primary.main', fontWeight: 800, mb: 1 }}
        >
          {club.name}
        </Typography>
        <Typography variant="subtitle1" sx={{ color: 'primary.main', fontWeight: 500 }}>
          Created: {formatDate(club.createdAt)}
        </Typography>
        <Box sx={{ position: 'absolute', top: 8, right: 16, opacity: 0.12 }}>
          <TrophyIcon sx={{ fontSize: 100, color: 'primary.main' }} aria-hidden />
        </Box>
      </Box>
    </Box>
  );
}
