import { z } from 'zod';
import { ImageRef } from '@/features/uploads/model';

/** A user as shown next to an activity, member row, comment or leaderboard entry. */
export interface UserSummary {
  id: string;
  name: string;
  avatarUrl: string | null;
}

/** The current user's profile as the browser sees it (no Strava tokens). */
export interface ProfileView {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  bio: string | null;
  stravaConnected: boolean;
  stravaAthleteId?: string;
  createdAt: string;
}

/** Fields a user may edit on their own profile. `null` clears bio/avatar; other keys are rejected. */
export const ProfilePatch = z
  .strictObject({
    name: z.string().trim().min(1).max(100),
    bio: z.string().trim().max(1000).nullable(),
    avatarUrl: ImageRef.nullable(),
  })
  .partial();
export type ProfilePatch = z.infer<typeof ProfilePatch>;
