'use client';

import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
  type Mutation,
  type Query,
} from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import type { QueryDomain } from '@/config/queryDomains';
import { ApiError } from '@/lib/fetcher';

/**
 * Cache invalidation is declared by the data that goes stale, not by the code that writes:
 * - every query key starts with its domain name (`['clubs', ...]`);
 * - a mutation sets `meta: { domain: 'clubs' }` (or several);
 * - a query derived from other domains sets `meta: { dependsOn: ['activities', 'clubs'] }`.
 * After a successful mutation, every query of that domain or depending on it is invalidated.
 * A mutation that may have written before failing also sets `mayWriteOnFailure: true`, so the
 * refresh runs whichever way it settles.
 */
declare module '@tanstack/react-query' {
  interface Register {
    queryKey: readonly [QueryDomain, ...ReadonlyArray<unknown>];
    queryMeta: { dependsOn?: readonly QueryDomain[] };
    mutationMeta: { domain?: QueryDomain | readonly QueryDomain[]; mayWriteOnFailure?: boolean };
  }
}

function affectedBy(domains: readonly QueryDomain[]) {
  return (query: Query) =>
    domains.includes(query.queryKey[0] as QueryDomain) ||
    (query.meta?.dependsOn ?? []).some((d) => domains.includes(d));
}

/** Retry once, except client errors (4xx): asking again gives the same answer. */
const retry = (failures: number, error: Error) =>
  failures < 1 && !(error instanceof ApiError && error.status < 500);

function createClient(): QueryClient {
  const refresh = (mutation: Mutation<unknown, unknown, unknown, unknown>) => {
    const domain = mutation.meta?.domain;
    if (!domain) return;
    return client.invalidateQueries({
      predicate: affectedBy(typeof domain === 'string' ? [domain] : domain),
    });
  };
  const client: QueryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry, refetchOnWindowFocus: false } },
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _context, mutation) => refresh(mutation),
      onError: (_error, _variables, _context, mutation) =>
        mutation.meta?.mayWriteOnFailure ? refresh(mutation) : undefined,
    }),
  });
  return client;
}

/** `getNextPageParam` for offset-paginated `{ items, total }` endpoints. */
export function nextOffset<T>(
  lastPage: { items: T[]; total: number },
  pages: { items: T[] }[],
): number | undefined {
  const loaded = pages.reduce((n, p) => n + p.items.length, 0);
  return loaded < lastPage.total ? loaded : undefined;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [client] = useState(createClient);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
