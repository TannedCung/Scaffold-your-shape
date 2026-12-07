import { NextResponse } from 'next/server';
import { z } from 'zod';
import { route } from '@/lib/http';
import type { StravaConnectError } from '@/features/strava/model';
import { StravaConnectFailure } from '@/features/strava/server/errors';
import { connectResultUrl, connectStrava, signInUrl } from '@/features/strava/server/oauth';

const CallbackQuery = z.object({
  code: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  error: z.string().optional(),
});

const back = (error?: StravaConnectError) => NextResponse.redirect(connectResultUrl(error));

// Strava redirects the browser here; every outcome is a redirect, never JSON.
export const GET = route({ auth: 'optional', query: CallbackQuery }, async ({ user, query }) => {
  if (!user) return NextResponse.redirect(signInUrl());
  if (query.error) return back('access_denied');
  if (!query.code || !query.state) return back('invalid_request');
  try {
    await connectStrava(user.id, { code: query.code, state: query.state });
    return back();
  } catch (error) {
    console.error('Strava connect failed:', error);
    return back(error instanceof StravaConnectFailure ? error.reason : 'failed');
  }
});
