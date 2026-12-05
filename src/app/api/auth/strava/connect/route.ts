import { NextResponse } from 'next/server';
import { route } from '@/lib/http';
import { authorizeUrl, signInUrl } from '@/features/strava/server/oauth';

// Browser navigation, so a missing session redirects to sign-in instead of returning 401 JSON.
export const GET = route({ auth: 'optional' }, async ({ user }) =>
  NextResponse.redirect(user ? await authorizeUrl(user.id) : signInUrl()),
);
