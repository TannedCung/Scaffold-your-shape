'use client';

import type { ReactNode } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { motion } from 'framer-motion';

const MotionCard = motion.create(Card);

/** Bento tile tones. `card` is a plain card; the rest are brand-colour tiles. */
export type StatCardTone = 'card' | 'mint' | 'leaf' | 'pine' | 'forest';

interface StatCardProps {
  title: string;
  value: ReactNode;
  subtitle?: string;
  icon: ReactNode;
  tone?: StatCardTone;
}

/** One headline number with a title, icon and optional subtitle. */
export function StatCard({ title, value, subtitle, icon, tone = 'card' }: StatCardProps) {
  const theme = useTheme();
  const { brand, common, primary, text, background } = theme.palette;

  // Text on mint/leaf uses the dark "on tile" green (≥ 5.9:1); on pine/forest, white and pale mint.
  const tones: Record<
    StatCardTone,
    { bg: string; fg: string; fg2: string; iconBg: string; iconFg: string }
  > = {
    card: {
      bg: background.paper,
      fg: text.primary,
      fg2: text.secondary,
      iconBg: alpha(primary.main, 0.12),
      iconFg: primary.main,
    },
    mint: {
      bg: brand.mint,
      fg: brand.forest,
      fg2: brand.onTile,
      iconBg: alpha(common.white, 0.55),
      iconFg: brand.forest,
    },
    leaf: {
      bg: brand.leaf,
      fg: brand.forest,
      fg2: brand.onTile,
      iconBg: alpha(common.white, 0.55),
      iconFg: brand.forest,
    },
    pine: {
      bg: brand.pine,
      fg: common.white,
      fg2: brand.tint,
      iconBg: alpha(common.white, 0.16),
      iconFg: common.white,
    },
    forest: {
      bg: brand.forest,
      fg: common.white,
      fg2: brand.mint,
      iconBg: alpha(brand.mint, 0.18),
      iconFg: brand.mint,
    },
  };
  const t = tones[tone];

  return (
    <MotionCard
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      sx={{
        height: '100%',
        bgcolor: t.bg,
        color: t.fg,
        boxShadow: tone === 'card' ? 1 : 'none',
        '&:hover': { boxShadow: 3 },
      }}
    >
      <CardContent>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}
        >
          <Typography variant="subtitle2" sx={{ color: t.fg2 }}>
            {title}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: t.iconBg,
              color: t.iconFg,
              borderRadius: '14px',
              width: 40,
              height: 40,
            }}
          >
            {icon}
          </Box>
        </Box>
        <Typography variant="h2" component="div" sx={{ color: t.fg, mb: 0.5, lineHeight: 1.1 }}>
          {value}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: t.fg2 }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </MotionCard>
  );
}
