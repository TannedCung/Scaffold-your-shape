import { Redis } from '@upstash/redis';

export function resolveUpstashRedisCredentials(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.UPSTASH_REDIS_URL ||
    process.env.KV_REST_API_URL ||
    process.env.REDIS_URL;

  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.UPSTASH_REDIS_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    process.env.REDIS_TOKEN ||
    '';

  if (!url) {
    return null;
  }

  return { url, token };
}

let redisClient: Redis | null = null;

export const getRedis = (): Redis => {
  if (!redisClient) {
    const creds = resolveUpstashRedisCredentials();
    if (!creds) {
      throw new Error(
        'Upstash Redis environment variables (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN) are required',
      );
    }
    redisClient = new Redis({
      url: creds.url,
      token: creds.token,
    });
  }
  return redisClient;
};

export const getLeaderboardKey = (clubId: string, activityType: string): string => {
  return `leaderboard:${clubId}:${activityType}`;
};

export const isRedisAvailable = async (): Promise<boolean> => {
  try {
    if (!resolveUpstashRedisCredentials()) {
      return false;
    }
    const redis = getRedis();
    await redis.ping();
    return true;
  } catch (error) {
    console.warn('Upstash Redis not available:', error);
    return false;
  }
};
