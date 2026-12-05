/** App-wide facts used by the shell, metadata, landing page and route guard. Client-safe, no React. */

export type NavIcon = 'dashboard' | 'club' | 'challenges' | 'profile' | 'workout' | 'exercises';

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
  tagline: 'Track Your Fitness Journey',
  description:
    'Track your workouts, join fitness challenges and connect with other fitness enthusiasts',
  keywords: ['fitness tracker', 'workout', 'exercise', 'challenge', 'fitness community'],
  supportEmail: 'support@scaffoldyourshape.com',
  repoUrl: 'https://github.com/TannedCung/Scaffold-your-shape',
  signInPath: '/sign-in',
  /** Where a signed-in user lands by default. */
  homePath: '/dashboard',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: 'dashboard' },
  { label: 'Club', href: '/club', icon: 'club' },
  { label: 'Challenges', href: '/challenges', icon: 'challenges' },
  { label: 'Profile', href: '/profile', icon: 'profile' },
  {
    label: 'Workout',
    icon: 'workout',
    children: [{ label: 'Exercises', href: '/workouts/exercises', icon: 'exercises' }],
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
