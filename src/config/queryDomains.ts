/** Names of the query-cache domains; every query key starts with one (see lib/queryClient). */
export const QUERY_DOMAINS = [
  'activities',
  'social',
  'challenges',
  'clubs',
  'exercises',
  'points',
  'profile',
  'strava',
  'stats',
] as const;

export type QueryDomain = (typeof QUERY_DOMAINS)[number];
