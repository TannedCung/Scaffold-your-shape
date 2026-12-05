'use client';

import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface DataStateProps<T> {
  /** Result of a query hook (TanStack Query). */
  query: { data: T | undefined; isPending: boolean; error: Error | null; refetch?: () => unknown };
  /** When true for the loaded data, `empty` is shown instead of children. */
  isEmpty?: (data: T) => boolean;
  empty?: ReactNode;
  loading?: ReactNode;
  children: (data: T) => ReactNode;
}

export function LoadingState() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
      <CircularProgress />
    </Box>
  );
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => unknown }) {
  return (
    <Alert
      severity="error"
      action={
        onRetry ? (
          <Button color="inherit" size="small" onClick={() => onRetry()}>
            Retry
          </Button>
        ) : undefined
      }
    >
      {message ?? 'Something went wrong'}
    </Alert>
  );
}

/** The one loading / error / empty / data switch every data view uses. */
export function DataState<T>({ query, isEmpty, empty, loading, children }: DataStateProps<T>) {
  if (query.isPending) return loading ?? <LoadingState />;
  if (query.error || query.data === undefined) {
    return <ErrorState message={query.error?.message} onRetry={query.refetch} />;
  }
  if (isEmpty?.(query.data)) {
    return (
      empty ?? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          Nothing here yet.
        </Typography>
      )
    );
  }
  return <>{children(query.data)}</>;
}
