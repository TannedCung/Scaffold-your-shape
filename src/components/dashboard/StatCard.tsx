'use client';

import React from 'react';
import { Card, CardContent, Typography, Box, useTheme, SvgIconProps } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { motion } from 'framer-motion';

// Create motion components
const MotionCard = motion(Card);

/** Bento tile tones. `card` is a plain white card; the rest are brand-colour tiles. */
export type StatCardTone = 'card' | 'mint' | 'leaf' | 'pine' | 'forest';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactElement<SvgIconProps>;
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'error';
  tone?: StatCardTone;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  color = 'primary',
  tone = 'card',
}: StatCardProps) {
  const theme = useTheme();
  const { brand } = theme.palette;

  // Text on mint/leaf uses the dark "on tile" green (≥ 5.9:1); on pine/forest, white and pale mint.
  const tones: Record<
    StatCardTone,
    { bg: string; fg: string; fg2: string; iconBg: string; iconFg: string }
  > = {
    card: {
      bg: theme.palette.background.paper,
      fg: theme.palette.text.primary,
      fg2: theme.palette.text.secondary,
      iconBg: alpha(theme.palette[color].main, 0.12),
      iconFg: theme.palette[color].main,
    },
    mint: {
      bg: brand.mint,
      fg: brand.forest,
      fg2: brand.onTile,
      iconBg: alpha('#FFFFFF', 0.55),
      iconFg: brand.forest,
    },
    leaf: {
      bg: brand.leaf,
      fg: brand.forest,
      fg2: brand.onTile,
      iconBg: alpha('#FFFFFF', 0.55),
      iconFg: brand.forest,
    },
    pine: {
      bg: brand.pine,
      fg: '#FFFFFF',
      fg2: brand.tint,
      iconBg: alpha('#FFFFFF', 0.16),
      iconFg: '#FFFFFF',
    },
    forest: {
      bg: brand.forest,
      fg: '#FFFFFF',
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
            component={motion.div}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: t.iconBg,
              color: t.iconFg,
              borderRadius: '14px',
              width: 40,
              height: 40,
            }}
          >
            {icon}
          </Box>
        </Box>
        <Typography
          component={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          variant="h2"
          sx={{ color: t.fg, mb: 0.5, lineHeight: 1.1 }}
        >
          {value}
        </Typography>
        {subtitle && (
          <Typography
            component={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.3 }}
            variant="body2"
            sx={{ color: t.fg2 }}
          >
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </MotionCard>
  );
}
