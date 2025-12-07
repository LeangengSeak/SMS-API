import { Request, Response, NextFunction } from "express";
import { ErrorCode } from "../shared/enums/error-code.enum";
import { TooManyRequestsException } from "../shared/utils/catch-errors";

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const rateLimitStore: RateLimitStore = {};

export interface RateLimitConfig {
  windowMs?: number; // Time window in milliseconds (default: 1 minute)
  maxRequests?: number; // Maximum requests per window (default: 10)
  keyGenerator?: (req: Request) => string; // Function to generate rate limit key
}

export const createApiKeyRateLimiter = (config: RateLimitConfig = {}) => {
  const windowMs = config.windowMs || 60 * 1000; // 1 minute default
  const maxRequests = config.maxRequests || 10; // 10 requests per window default
  const keyGenerator = config.keyGenerator || ((req: Request) => {
    return req.headers["x-admin-api-key"] as string ||
           req.headers["x-student-api-key"] as string ||
           req.headers["x-refresh-token-api-key"] as string ||
           req.ip || "unknown";
  });

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyGenerator(req);
    const now = Date.now();

    // Initialize or retrieve rate limit data
    if (!rateLimitStore[key]) {
      rateLimitStore[key] = {
        count: 0,
        resetTime: now + windowMs,
      };
    }

    const limitData = rateLimitStore[key];

    // Reset if window has expired
    if (now >= limitData.resetTime) {
      limitData.count = 0;
      limitData.resetTime = now + windowMs;
    }

    // Check if limit exceeded
    if (limitData.count >= maxRequests) {
      const retryAfter = Math.ceil((limitData.resetTime - now) / 1000);
      res.set("Retry-After", retryAfter.toString());
      
      throw new TooManyRequestsException(
        `Rate limit exceeded. Too many requests. Retry after ${retryAfter} seconds.`,
        ErrorCode.RATE_LIMIT_EXCEEDED
      );
    }

    // Increment request count
    limitData.count++;

    // Add rate limit info to response headers
    res.set("X-RateLimit-Limit", maxRequests.toString());
    res.set("X-RateLimit-Remaining", (maxRequests - limitData.count).toString());
    res.set("X-RateLimit-Reset", limitData.resetTime.toString());

    next();
  };
};

/**
 * Cleanup old entries from the rate limit store (call periodically)
 */
export const cleanupRateLimitStore = () => {
  const now = Date.now();
  for (const key in rateLimitStore) {
    if (rateLimitStore[key] && rateLimitStore[key].resetTime < now) {
      delete rateLimitStore[key];
    }
  }
};

// Cleanup every 5 minutes
setInterval(cleanupRateLimitStore, 5 * 60 * 1000);
