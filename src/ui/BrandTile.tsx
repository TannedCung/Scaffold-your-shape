'use client';

import { Box, Card, CardContent, Typography } from '@mui/material';
import { alpha, type Theme } from '@mui/material/styles';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { MotionBox } from './motion';

export type BrandTone = 'mint' | 'leaf' | 'pine' | 'forest';

const TONES: Record<
  BrandTone,
  { bg: string; fg: string; body: string; ring: (theme: Theme) => string }
> = {
  mint: {
    bg: 'brand.mint',
    fg: 'brand.forest',
    body: 'brand.onTile',
    ring: (t) => alpha(t.palette.common.white, 0.55),
  },
  leaf: {
    bg: 'brand.leaf',
    fg: 'brand.forest',
    body: 'brand.onTile',
    ring: (t) => alpha(t.palette.common.white, 0.55),
  },
  pine: {
    bg: 'brand.pine',
    fg: 'common.white',
    body: 'brand.tint',
    ring: (t) => alpha(t.palette.common.white, 0.16),
  },
  forest: {
    bg: 'brand.forest',
    fg: 'common.white',
    body: 'brand.mint',
    ring: (t) => alpha(t.palette.brand.mint, 0.18),
  },
};

const MotionCard = motion.create(Card);

interface BrandTileProps {
  tone: BrandTone;
  icon: ReactNode;
  title: string;
  children: ReactNode;
  /** Seconds to wait before the icon pops in. */
  delay?: number;
}

/** Solid brand-colour tile with an icon badge, title and short text. Lifts on hover. */
export function BrandTile({ tone, icon, title, children, delay = 0 }: BrandTileProps) {
  const t = TONES[tone];
  return (
    <MotionCard
      sx={{ height: '100%', bgcolor: t.bg, color: t.fg, boxShadow: 'none' }}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
    >
      <CardContent sx={{ textAlign: 'center', p: 4 }}>
        <MotionBox
          sx={{
            display: 'inline-flex',
            p: 2,
            mb: 2,
            borderRadius: '50%',
            bgcolor: t.ring,
            color: 'inherit',
          }}
          initial={{ scale: 0.8, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20, delay }}
          viewport={{ once: true }}
        >
          {icon}
        </MotionBox>
        <Typography variant="h5" component="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
          {title}
        </Typography>
        <Box component="p" sx={{ m: 0, typography: 'body1', color: t.body }}>
          {children}
        </Box>
      </CardContent>
    </MotionCard>
  );
}
