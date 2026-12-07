'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useSnackbar } from '@/ui/Snackbar';
import * as api from '@/features/strava/client';
import { parseConnectResult, withoutConnectResult } from '@/features/strava/model';

export function useStravaStatus() {
  return useQuery({ queryKey: ['strava', 'status'], queryFn: api.getStravaStatus });
}

/** Imports a page of Strava activities (writes activities, not just Strava state). */
export function useStravaImport() {
  return useMutation({
    mutationFn: api.importFromStrava,
    meta: { domain: ['strava', 'activities'] },
  });
}

export function useDisconnectStrava() {
  return useMutation({ mutationFn: api.disconnectStrava, meta: { domain: 'strava' } });
}

/** Shows the OAuth callback's result (see `connectResultQuery`) once, then removes it from the URL. */
export function useStravaConnectResult() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { showSuccess, showError } = useSnackbar();
  const shown = useRef(false);

  useEffect(() => {
    const result = parseConnectResult(searchParams);
    if (!result || shown.current) return;
    shown.current = true;
    if (result.ok) showSuccess('Connected to Strava');
    else showError(result.message);
    const rest = withoutConnectResult(new URLSearchParams(searchParams.toString())).toString();
    router.replace(rest ? `${pathname}?${rest}` : pathname, { scroll: false });
  }, [searchParams, router, pathname, showSuccess, showError]);
}
