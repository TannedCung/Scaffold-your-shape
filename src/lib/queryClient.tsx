'use client';

import { MutationCache, QueryClient, QueryClientProvider, type Query } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import type { QueryDomain } from '@/config/queryDomains';

/**
 * Cache invalidation is declared by the data that goes stale, not by the code that writes:
 * - every query key starts with its domain name (`['clubs', ...]`);
 * - a mutation sets `meta: { domain: 'clubs' }` (or several);
 * - a query derived from other domains sets `meta: { dependsOn: ['activities', 'clubs'] }`.
 * After a successful mutation, every query of that domain or depending on it is invalidated.
 */
declare module '@tanstack/react-query' {
  interface Register {
    queryKey: readonly [QueryDomain, ...ReadonlyArray<unknown>];
    queryMeta: { dependsOn?: readonly QueryDomain[] };
    mutationMeta: { domain?: QueryDomain | readonly QueryDomain[] };
  }
}

function affectedBy(domains: readonly QueryDomain[]) {
  return (query: Query) =>
    domains.includes(query.queryKey[0] as QueryDomain) ||
    (query.meta?.dependsOn ?? []).some((d) => domains.includes(d));
}

function createClient(): QueryClient {
  const client: QueryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
    mutationCache: new MutationCache({
      onSuccess: (_data, _variables, _context, mutation) => {
        const domain = mutation.meta?.domain;
        if (!domain) return;
        return client.invalidateQueries({
          predicate: affectedBy(typeof domain === 'string' ? [domain] : domain),
        });
      },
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
