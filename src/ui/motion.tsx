'use client';

import { Box, type SxProps, type Theme } from '@mui/material';
import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

/** The app's motion vocabulary. Use these instead of per-file `motion(X)` wrappers and variants. */

export const MotionBox = motion.create(Box);

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/** Container that reveals its `fadeInUp` children one after another. */
export const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

export function Reveal({ children, sx }: { children: ReactNode; sx?: SxProps<Theme> }) {
  return (
    <MotionBox initial="hidden" animate="visible" variants={fadeInUp} sx={sx}>
      {children}
    </MotionBox>
  );
}
