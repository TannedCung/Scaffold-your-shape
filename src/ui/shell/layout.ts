/** Shell geometry, used by every shell piece so they cannot disagree. */
export const SIDEBAR_WIDTH = 280;

/** From this breakpoint up the sidebar is a persistent column; below it, a modal drawer. */
export const DESKTOP_BREAKPOINT = 'md';

/** Who is signed in, as the shell displays it. */
export interface ShellUser {
  name: string | null;
  email: string | null;
  image: string | null;
}
