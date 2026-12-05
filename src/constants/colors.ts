/**
 * Design tokens for the "Bento Brand" design system.
 *
 * Brand colours (★): #3D8D7A pine, #A3D1C6 mint, #B3D8A8 leaf, #FBFFE4 cream.
 * Surfaces: cream ground, white chart cards, brand-colour tiles for headline stats.
 *
 * Components should read these through the MUI theme (`primary.main`, `brand.mint`,
 * `text.secondary`, …). Import from here only where a raw hex is required
 * (canvas/WebGL/map markers, or values concatenated with an alpha suffix).
 */

/** Pine — primary. Actions, focus, navigation, selected states. */
export const PINE = {
  50: '#EEF7F4',
  100: '#D7ECE5',
  200: '#A3D1C6', // ★ mint
  300: '#79B9A9',
  400: '#56A28F',
  500: '#3D8D7A', // ★ pine — large text / icons only on white (3.97:1)
  600: '#2F7262', // action colour — white text 5.67:1
  700: '#285E52',
  800: '#1F4A41',
  900: '#15332D',
} as const;

/** Leaf — progress. Goals met, streaks, positive deltas. */
export const LEAF = {
  50: '#F2F9EF',
  100: '#E1F0DB',
  200: '#CBE5C2',
  300: '#B3D8A8', // ★ leaf
  400: '#93C584',
  500: '#74AE63',
  600: '#5A904B',
  700: '#44703A',
  800: '#365A2E',
} as const;

/** Cream & ink — neutrals. */
export const NEUTRAL = {
  ground: '#FBFFE4', // ★ page background
  card: '#FFFFFF',
  well: '#F1F5E2', // inset areas, tracks, empty states
  tonal: '#E6EDD5', // tonal buttons, hover on well
  divider: '#E2E9D0',
  muted: '#6B7F78', // placeholder / disabled (4.16:1 on cream)
  text2: '#4D635D', // secondary text (6.30:1)
  ink: '#17302A', // primary text (13.75:1)
  onTile: '#1F4A41', // secondary text on mint / leaf tiles (≥ 5.9:1)
  onDark: '#FFFFFF', // text on pine / forest / status fills
} as const;

/** Semantic status colours: foreground on its own tint. Always pair with an icon + label. */
export const STATUS = {
  success: { main: '#2E7D3F', bg: '#E3F1E2' },
  warning: { main: '#A86A0C', bg: '#FCF0D6' },
  error: { main: '#B42F25', bg: '#FBE4E1' },
  info: { main: '#2C6A96', bg: '#E0EDF6' },
} as const;

/** Card elevation used across the app (no outline; soft forest-tinted shadow). */
export const CARD_SHADOW = '0 1px 2px rgba(21,51,45,0.06), 0 6px 18px -8px rgba(21,51,45,0.14)';
export const CARD_SHADOW_HOVER =
  '0 2px 4px rgba(21,51,45,0.06), 0 14px 28px -10px rgba(21,51,45,0.22)';
/** Floating surfaces: dialogs, menus. */
export const OVERLAY_SHADOW =
  '0 4px 8px rgba(21,51,45,0.08), 0 24px 48px -16px rgba(21,51,45,0.28)';

/**
 * Activity categories — earth tones, fixed order, never cycled.
 * Validated for CVD separation and ≥ 3:1 contrast on cream and white.
 */
export const CATEGORY_COLORS = {
  run: '#00866A',
  strength: '#BF8532',
  ride: '#3070A8',
  walk: '#699541',
  yoga: '#835392',
  swim: '#BF624B',
  other: '#A6B4AC',
} as const;

/** Leaderboard medals. */
export const MEDAL = {
  gold: '#D4A72C',
  silver: '#A9B4B0',
  bronze: '#B87333',
} as const;

/** Third-party brand colours that must not be re-themed. */
export const STRAVA_ORANGE = '#FC4C02';
