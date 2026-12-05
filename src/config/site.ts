/** App-wide facts used by the shell, metadata, landing page and route guard. Client-safe, no React. */

export type NavIcon =
  'dashboard' | 'activities' | 'club' | 'challenges' | 'profile' | 'workout' | 'exercises';

export interface NavLink {
  label: string;
  href: string;
  icon: NavIcon;
}

export interface NavGroup {
  label: string;
  icon: NavIcon;
  children: NavLink[];
}

export type NavItem = NavLink | NavGroup;

export const site = {
  name: 'Scaffold Your Shape',
  /** Default page title; other pages use `<page> | name`. */
  title: 'Scaffold Your Shape — Track Workouts, Clubs & Fitness Challenges',
  description:
    'Log indoor exercises and outdoor activities, visualize target muscles in 3D, sync with Strava, and compete with friends in clubs and fitness challenges.',
  /** Shorter description for social cards. */
  shareDescription:
    'Log indoor exercises and outdoor activities, visualize target muscles in 3D, sync with Strava, and compete in clubs and challenges.',
  keywords: [
    'fitness tracker',
    'workout log',
    'running club',
    'fitness challenges',
    'Strava sync',
    '3D muscle anatomy',
    'Scaffold Your Shape',
  ],
  /** Public origin used when `NEXT_PUBLIC_BASE_URL` is not set. */
  productionUrl: 'https://tannedandmiked.tannedcung.com',
  supportEmail: 'support@scaffoldyourshape.com',
  repoUrl: 'https://github.com/TannedCung/Scaffold-your-shape',
  signInPath: '/sign-in',
  exercisesPath: '/workouts/exercises',
  privacyPath: '/privacy',
  termsPath: '/terms',
  /** Where a signed-in user lands by default. */
  homePath: '/dashboard',
} as const;

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: site.privacyPath },
  { label: 'Terms of Service', href: site.termsPath },
] as const;

export const FOOTER_LINKS = [{ label: 'Exercises', href: site.exercisesPath }, ...LEGAL_LINKS];

/** Pages search engines may index (robots allow-list and sitemap). */
export const PUBLIC_PAGES = [
  '/',
  site.signInPath,
  site.exercisesPath,
  site.privacyPath,
  site.termsPath,
];

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
  { label: 'Activities', href: '/activities', icon: 'activities' },
  { label: 'Club', href: '/club', icon: 'club' },
  { label: 'Challenges', href: '/challenges', icon: 'challenges' },
  { label: 'Profile', href: '/profile', icon: 'profile' },
  {
    label: 'Workout',
    icon: 'workout',
    children: [{ label: 'Exercises', href: site.exercisesPath, icon: 'exercises' }],
  },
];

/**
 * Pages that need a session; `proxy.ts` redirects anonymous visitors to sign-in.
 * `/workouts/exercises` is a public library, so it is not listed.
 */
export const PROTECTED_PREFIXES = [
  '/dashboard',
  '/club',
  '/challenges',
  '/profile',
  '/activities',
] as const;

/** True when `pathname` is `prefix` or below it (segment match, so `/club` does not match `/clubs`). */
export function isUnderPath(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((prefix) => isUnderPath(pathname, prefix));
}

export function copyrightLine(): string {
  return `© ${new Date().getFullYear()} ${site.name}. All rights reserved.`;
}
