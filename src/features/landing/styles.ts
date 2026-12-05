import { alpha } from '@mui/material/styles';
import { NEUTRAL, PINE } from '@/constants/colors';

// The landing page is all server components, which cannot pass theme callbacks in `sx`,
// so its translucent overlays are precomputed from the colour tokens.
export const overlay = {
  navBg: alpha(PINE[900], 0.94),
  navBorder: alpha(PINE[200], 0.14),
  whiteHover: alpha(NEUTRAL.onDark, 0.08),
  /** Icon badge on mint / leaf tiles. */
  onLightTile: alpha(NEUTRAL.onDark, 0.55),
  /** Icon badge and chips on pine tiles. */
  onPineTile: alpha(NEUTRAL.onDark, 0.16),
  progressTrack: alpha(NEUTRAL.onDark, 0.2),
  /** Icon badge on forest tiles. */
  onForestTile: alpha(PINE[200], 0.18),
  mintChip: alpha(PINE[200], 0.16),
  mintChipBorder: alpha(PINE[200], 0.28),
  mintOutline: alpha(PINE[200], 0.45),
  mintHover: alpha(PINE[200], 0.08),
};

/** Primary call to action on dark surfaces. */
export const mintButtonSx = {
  bgcolor: 'brand.mint',
  color: 'brand.forest',
  fontWeight: 700,
  '&:hover': { bgcolor: 'brand.leaf' },
} as const;

/** Secondary call to action on dark surfaces. */
export const outlinedOnDarkSx = {
  borderColor: overlay.mintOutline,
  color: 'common.white',
  '&:hover': { borderColor: 'brand.mint', bgcolor: overlay.mintHover },
} as const;

/** Square-ish icon holder used by tiles and cards. */
export function iconBadgeSx(size: number, radius: number) {
  return {
    width: size,
    height: size,
    borderRadius: `${radius}px`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  } as const;
}
