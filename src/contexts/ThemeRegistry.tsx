'use client';

import { ThemeProvider, createTheme, alpha } from '@mui/material/styles';
import type { Shadows } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ReactNode } from 'react';
import { NextAppDirEmotionCacheProvider } from './EmotionCache';
import { PINE, LEAF, NEUTRAL, STATUS, CARD_SHADOW, CARD_SHADOW_HOVER } from '@/constants/colors';

declare module '@mui/material/styles' {
  interface Palette {
    brand: BrandPalette;
  }
  interface PaletteOptions {
    brand?: BrandPalette;
  }
}

/** Bento tiles and surfaces, addressable in `sx` as e.g. `bgcolor: 'brand.mint'`. */
interface BrandPalette {
  pine: string;
  mint: string;
  leaf: string;
  forest: string;
  tint: string;
  well: string;
  tonal: string;
  onTile: string;
}

const displayFont = ['var(--font-display)', '"Space Grotesk"', 'system-ui', 'sans-serif'].join(',');
const bodyFont = [
  'var(--font-body)',
  '"Inter"',
  'system-ui',
  '-apple-system',
  '"Segoe UI"',
  'sans-serif',
].join(',');

// Soft forest-tinted elevation instead of Material's grey drop shadows.
const shadows = [
  'none',
  CARD_SHADOW,
  CARD_SHADOW,
  CARD_SHADOW_HOVER,
  ...Array(21).fill('0 4px 8px rgba(21,51,45,0.08), 0 24px 48px -16px rgba(21,51,45,0.28)'),
] as Shadows;

const theme = createTheme({
  palette: {
    primary: {
      light: PINE[500],
      main: PINE[600],
      dark: PINE[700],
      contrastText: '#FFFFFF',
    },
    secondary: {
      light: LEAF[300],
      main: LEAF[700],
      dark: '#365A2E',
      contrastText: '#FFFFFF',
    },
    success: { main: STATUS.success.main, light: STATUS.success.bg, contrastText: '#FFFFFF' },
    warning: { main: STATUS.warning.main, light: STATUS.warning.bg, contrastText: '#FFFFFF' },
    error: { main: STATUS.error.main, light: STATUS.error.bg, contrastText: '#FFFFFF' },
    info: { main: STATUS.info.main, light: STATUS.info.bg, contrastText: '#FFFFFF' },
    background: {
      default: NEUTRAL.ground,
      paper: NEUTRAL.card,
    },
    text: {
      primary: NEUTRAL.ink,
      secondary: NEUTRAL.text2,
      disabled: NEUTRAL.muted,
    },
    divider: NEUTRAL.divider,
    action: {
      hover: alpha(PINE[600], 0.06),
      selected: alpha(PINE[600], 0.12),
      focus: alpha(PINE[600], 0.16),
    },
    brand: {
      pine: PINE[600],
      mint: PINE[200],
      leaf: LEAF[300],
      forest: PINE[900],
      tint: PINE[50],
      well: NEUTRAL.well,
      tonal: NEUTRAL.tonal,
      onTile: NEUTRAL.onTile,
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows,
  typography: {
    fontFamily: bodyFont,
    h1: { fontFamily: displayFont, fontWeight: 700, fontSize: '2.75rem', letterSpacing: '-0.02em' },
    h2: {
      fontFamily: displayFont,
      fontWeight: 700,
      fontSize: '2.125rem',
      letterSpacing: '-0.02em',
    },
    h3: {
      fontFamily: displayFont,
      fontWeight: 700,
      fontSize: '1.625rem',
      letterSpacing: '-0.01em',
    },
    h4: {
      fontFamily: displayFont,
      fontWeight: 700,
      fontSize: '1.375rem',
      letterSpacing: '-0.01em',
    },
    h5: { fontFamily: displayFont, fontWeight: 600, fontSize: '1.125rem' },
    h6: { fontFamily: displayFont, fontWeight: 600, fontSize: '1rem' },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    overline: { fontWeight: 600, letterSpacing: '0.08em' },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: NEUTRAL.ground,
          color: NEUTRAL.ink,
          WebkitFontSmoothing: 'antialiased',
          fontVariantNumeric: 'tabular-nums',
        },
      },
    },
    MuiPaper: {
      defaultProps: { elevation: 1 },
      styleOverrides: {
        rounded: { borderRadius: 20 },
        outlined: { borderColor: NEUTRAL.divider },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 1 },
      styleOverrides: {
        root: {
          borderRadius: 24,
          border: 'none',
          boxShadow: CARD_SHADOW,
          transition: 'box-shadow 200ms ease, transform 200ms ease',
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: { padding: 24, '&:last-child': { paddingBottom: 24 } },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, paddingInline: 20 },
        sizeSmall: { paddingInline: 14 },
        sizeLarge: { paddingInline: 28, minHeight: 48 },
        outlined: { borderColor: NEUTRAL.divider, '&:hover': { borderColor: PINE[400] } },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { borderRadius: 999 } },
    },
    MuiFab: {
      defaultProps: { color: 'primary' },
      styleOverrides: { root: { boxShadow: CARD_SHADOW_HOVER } },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 999,
          '&.MuiChip-filledPrimary': { backgroundColor: PINE[600], color: '#FFFFFF' },
          '&.MuiChip-outlinedPrimary': { borderColor: PINE[400], color: PINE[700] },
        },
        filled: { backgroundColor: NEUTRAL.tonal },
        outlined: { borderColor: NEUTRAL.divider },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: NEUTRAL.card,
          '& .MuiOutlinedInput-notchedOutline': { borderColor: NEUTRAL.divider },
          '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: PINE[300] },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: PINE[600],
            borderWidth: 2,
          },
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: 'inherit' },
      styleOverrides: {
        root: {
          backgroundColor: NEUTRAL.ground,
          color: NEUTRAL.ink,
          borderBottom: `1px solid ${NEUTRAL.divider}`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: { backgroundColor: NEUTRAL.ground, borderRight: 'none', borderRadius: 0 },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 24, boxShadow: shadows[8] },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: { borderRadius: 16, boxShadow: shadows[8] },
      },
    },
    MuiPopover: {
      styleOverrides: {
        paper: { borderRadius: 16 },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          '&.Mui-selected': {
            backgroundColor: PINE[50],
            color: PINE[700],
            fontWeight: 600,
            '& .MuiListItemIcon-root': { color: PINE[600] },
            '&:hover': { backgroundColor: PINE[100] },
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        indicator: { height: 3, borderRadius: 3 },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { textTransform: 'none', fontWeight: 600, minHeight: 48 },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: { backgroundColor: NEUTRAL.well, borderRadius: 999, padding: 4, gap: 4 },
        grouped: { border: 'none', borderRadius: '999px !important' },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 600,
          paddingInline: 16,
          color: NEUTRAL.text2,
          '&.Mui-selected': {
            backgroundColor: NEUTRAL.card,
            color: NEUTRAL.ink,
            boxShadow: CARD_SHADOW,
            '&:hover': { backgroundColor: NEUTRAL.card },
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { height: 8, borderRadius: 999, backgroundColor: NEUTRAL.well },
        bar: { borderRadius: 999 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: { backgroundColor: PINE[900], borderRadius: 8, fontSize: 12, padding: '6px 10px' },
        arrow: { color: PINE[900] },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: { borderRadius: 16 },
      },
    },
    MuiDivider: {
      styleOverrides: { root: { borderColor: NEUTRAL.divider } },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: { backgroundColor: NEUTRAL.tonal },
        rectangular: { borderRadius: 24 },
      },
    },
    MuiAvatar: {
      styleOverrides: {
        colorDefault: { backgroundColor: PINE[200], color: PINE[800] },
      },
    },
  },
});

export default function ThemeRegistry({ children }: { children: ReactNode }) {
  return (
    <NextAppDirEmotionCacheProvider options={{ key: 'mui' }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </NextAppDirEmotionCacheProvider>
  );
}
