'use client';

import { Box, type SxProps, type Theme } from '@mui/material';
import { motion, type Variants } from 'framer-motion';
import type { ReactNode } from 'react';

/** The app's motion vocabulary. Use these instead of per-file `motion(X)` wrappers and variants. */

export const MotionBox = motion.create(Box);

/** Fade in while rising slightly. */
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

/** Container that reveals its `fadeInUp` children one after another. */
export const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

interface RevealProps {
  children: ReactNode;
  /** Seconds to wait before animating. */
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
  sx?: SxProps<Theme>;
}

/** Entrance animation for a block: fades in and rises. */
export function Reveal({ children, delay = 0, inView = false, sx }: RevealProps) {
  const target = {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' as const, delay },
  };
  return (
    <MotionBox
      initial={{ opacity: 0, y: 16 }}
      {...(inView
        ? { whileInView: target, viewport: { once: true, amount: 0.3 } }
        : { animate: target })}
      sx={sx}
    >
      {children}
    </MotionBox>
  );
}

/** Grows on hover and dips on press; wrap a call-to-action button. */
export function Pressable({ children }: { children: ReactNode }) {
  return (
    <MotionBox
      sx={{ display: 'inline-flex' }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {children}
    </MotionBox>
  );
}
