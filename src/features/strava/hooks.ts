'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useSnackbar } from '@/contexts/SnackbarProvider';
import { profileKeys } from '@/features/profile/hooks';
import * as api from '@/features/strava/client';
import { parseConnectResult, withoutConnectResult } from '@/features/strava/model';

/** Imports a page of Strava activities; imported activities feed every derived view, so all queries refresh. */
export function useStravaImport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.importFromStrava,
    onSuccess: () => queryClient.invalidateQueries(),
  });
}

export function useDisconnectStrava() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: api.disconnectStrava,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: profileKeys.current }),
  });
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
