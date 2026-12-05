import 'server-only';

/**
 * The only reader of server configuration. Values are read lazily so builds work
 * without runtime secrets; a missing required value throws when first used.
 * Keep `.env.example` in sync with this list.
 */
const required = (name: string) => () => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}`);
  return value;
};
const optional = (name: string) => () => process.env[name] || undefined;

const spec = {
  DATABASE_URL: required('DATABASE_URL'),
  NEXTAUTH_SECRET: required('NEXTAUTH_SECRET'),
  NEXTAUTH_URL: required('NEXTAUTH_URL'),
  GOOGLE_CLIENT_ID: required('GOOGLE_CLIENT_ID'),
  GOOGLE_CLIENT_SECRET: required('GOOGLE_CLIENT_SECRET'),
  STRAVA_CLIENT_ID: required('STRAVA_CLIENT_ID'),
  STRAVA_CLIENT_SECRET: required('STRAVA_CLIENT_SECRET'),
  STRAVA_REDIRECT_URI: required('STRAVA_REDIRECT_URI'),
  CLOUDFLARE_R2_ACCOUNT_ID: required('CLOUDFLARE_R2_ACCOUNT_ID'),
  CLOUDFLARE_R2_BUCKET: required('CLOUDFLARE_R2_BUCKET'),
  CLOUDFLARE_R2_ACCESS_KEY_ID: required('CLOUDFLARE_R2_ACCESS_KEY_ID'),
  CLOUDFLARE_R2_SECRET_ACCESS_KEY: required('CLOUDFLARE_R2_SECRET_ACCESS_KEY'),
  CLOUDFLARE_R2_PUBLIC_URL: optional('CLOUDFLARE_R2_PUBLIC_URL'),
  PILI_API_ENDPOINT: required('PILI_API_ENDPOINT'),
  /** Public origin for canonical URLs, sitemap and robots; falls back to `site.productionUrl`. */
  NEXT_PUBLIC_BASE_URL: optional('NEXT_PUBLIC_BASE_URL'),
} as const;

type Env = { readonly [K in keyof typeof spec]: ReturnType<(typeof spec)[K]> };

export const env = Object.defineProperties(
  {},
  Object.fromEntries(
    Object.entries(spec).map(([key, read]) => [key, { get: read, enumerable: true }]),
  ),
) as Env;
