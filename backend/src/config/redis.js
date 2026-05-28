import Redis from 'ioredis';
import { env } from './env.js';

let redis = null;

export function getRedis() {
  if (!redis) {
    redis = new Redis(env.redisUrl, { maxRetriesPerRequest: 2, lazyConnect: true });
    redis.on('error', () => {});
  }
  return redis;
}

export async function cacheGet(key) {
  try {
    const r = getRedis();
    await r.connect().catch(() => {});
    const val = await r.get(key);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key, value, ttlSec = 120) {
  try {
    const r = getRedis();
    await r.connect().catch(() => {});
    await r.setex(key, ttlSec, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}
