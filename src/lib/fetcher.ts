/** Error thrown by `apiFetch` for non-2xx responses; `message` is the server's `error` field. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

/** JSON fetch against the app's own API routes. */
export async function apiFetch<T>(
  path: string,
  { method = 'GET', body, query }: { method?: string; body?: unknown; query?: Query } = {},
): Promise<T> {
  const search = query
    ? new URLSearchParams(
        Object.entries(query).flatMap(([k, v]) =>
          v === undefined || v === null || v === '' ? [] : [[k, String(v)]],
        ),
      ).toString()
    : '';
  const response = await fetch(search ? `${path}?${search}` : path, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data: unknown = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
        ? data.error
        : `Request failed (${response.status})`;
    throw new ApiError(response.status, message);
  }
  return data as T;
}
