import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import { createClient } from 'redis';

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379',
});

redisClient.connect().catch(console.error);

interface RateLimitTier {
  requestsPerHour: number;
  requestsPerMinute: number;
}

// Rate limits by subscription tier
const RATE_LIMITS: Record<string, RateLimitTier> = {
  free: {
    requestsPerHour: 1000,
    requestsPerMinute: 60,
  },
  basic: {
    requestsPerHour: 5000,
    requestsPerMinute: 200,
  },
  premium: {
    requestsPerHour: 20000,
    requestsPerMinute: 500,
  },
  enterprise: {
    requestsPerHour: 100000,
    requestsPerMinute: 2000,
  },
};

// Custom Redis store for rate limiting
class RedisStore {
  async increment(key: string): Promise<{ totalHits: number; resetTime: Date }> {
    const current = await redisClient.incr(key);
    
    if (current === 1) {
      await redisClient.expire(key, 3600); // 1 hour expiry
    }
    
    const ttl = await redisClient.ttl(key);
    const resetTime = new Date(Date.now() + ttl * 1000);
    
    return { totalHits: current, resetTime };
  }

  async decrement(key: string): Promise<void> {
    await redisClient.decr(key);
  }

  async resetKey(key: string): Promise<void> {
    await redisClient.del(key);
  }
}

const store = new RedisStore();

// Get rate limit for user's tier
export const getTierRateLimit = (tier: string = 'free'): RateLimitTier => {
  return RATE_LIMITS[tier] || RATE_LIMITS.free;
};

// Dynamic rate limiter based on tier
export const dynamicRateLimiter = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // @ts-ignore
    const tier = req.user?.tier || 'free';
    // @ts-ignore
    const userId = req.user?.userId || req.ip;
    
    const limits = getTierRateLimit(tier);
    const key = `ratelimit:${userId}:hour`;
    
    const { totalHits, resetTime } = await store.increment(key);
    
    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', limits.requestsPerHour.toString());
    res.setHeader('X-RateLimit-Remaining', Math.max(0, limits.requestsPerHour - totalHits).toString());
    res.setHeader('X-RateLimit-Reset', resetTime.toISOString());
    
    if (totalHits > limits.requestsPerHour) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit exceeded',
        retryAfter: resetTime.toISOString(),
        limit: limits.requestsPerHour,
      });
    }
    
    next();
  } catch (error) {
    console.error('Rate limiter error:', error);
    next(); // Fail open - don't block requests if rate limiter fails
  }
};

// Standard rate limiter for public endpoints
export const publicRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Strict rate limiter for auth endpoints
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 login attempts per window
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Don't count successful logins
});

// API endpoint rate limiter with custom window
export const createCustomRateLimiter = (windowMinutes: number, maxRequests: number) => {
  return rateLimit({
    windowMs: windowMinutes * 60 * 1000,
    max: maxRequests,
    message: `Rate limit exceeded: ${maxRequests} requests per ${windowMinutes} minutes`,
    standardHeaders: true,
    legacyHeaders: false,
  });
};

export default dynamicRateLimiter;
