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

/** The `ApiError` for a non-2xx response; reads the server's `{ error }` body when there is one. */
export async function apiErrorFrom(response: Response): Promise<ApiError> {
  const data: unknown = await response.json().catch(() => null);
  const message =
    data && typeof data === 'object' && 'error' in data && typeof data.error === 'string'
      ? data.error
      : `Request failed (${response.status})`;
  return new ApiError(response.status, message);
}

interface FetchOptions {
  method?: string;
  query?: Query;
  /** Sent as JSON. */
  body?: unknown;
  /** Sent as-is (e.g. a File) instead of `body`. */
  rawBody?: BodyInit;
}

/** JSON fetch against the app's own API routes. */
export async function apiFetch<T>(
  path: string,
  { method = 'GET', body, rawBody, query }: FetchOptions = {},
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
    body: rawBody ?? (body === undefined ? undefined : JSON.stringify(body)),
  });
  if (!response.ok) throw await apiErrorFrom(response);
  return (response.status === 204 ? null : await response.json()) as T;
}
