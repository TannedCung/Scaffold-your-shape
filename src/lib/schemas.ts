import { z } from 'zod';

/** Any date or date-time string `Date` can parse, normalized to an ISO timestamp. */
export const DateTimeString = z
  .string()
  .refine((s) => !Number.isNaN(Date.parse(s)), 'Invalid date')
  .transform((s) => new Date(s).toISOString());
