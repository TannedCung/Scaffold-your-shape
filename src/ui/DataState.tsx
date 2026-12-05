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

/** The one loading / error / empty / data switch every data view uses. */
export function DataState<T>({ query, isEmpty, empty, loading, children }: DataStateProps<T>) {
  if (query.isPending) {
    return (
      loading ?? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress />
        </Box>
      )
    );
  }
  if (query.error || query.data === undefined) {
    return (
      <Alert
        severity="error"
        action={
          query.refetch ? (
            <Button color="inherit" size="small" onClick={() => query.refetch?.()}>
              Retry
            </Button>
          ) : undefined
        }
      >
        {query.error?.message ?? 'Something went wrong'}
      </Alert>
    );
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
