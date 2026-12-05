import 'server-only';
import { site } from '@/config/site';
import { env } from '@/lib/env';

/** Absolute public origin, without a trailing slash. */
export function siteUrl(): string {
  return (env.NEXT_PUBLIC_BASE_URL ?? site.productionUrl).replace(/\/$/, '');
}
