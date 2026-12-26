import { TooManyRequestsError } from "../utils/errors.js";

/**
 * Memory-bounded fixed-window rate limiter with automatic stale-bucket sweep.
 * Ideal for single-instance free-tier deployments with zero Redis dependency.
 */
export function createRateLimiter({
  max,
  windowMs,
  keyPrefix = "api",
  maxBuckets = 2000,
}) {
  const buckets = new Map();

  function getClientKey(req) {
    const forwarded = req.headers["x-forwarded-for"];
    const ip =
      typeof forwarded === "string" && forwarded.length > 0
        ? forwarded.split(",")[0].trim()
        : req.ip || req.socket?.remoteAddress || "unknown";
    return `${keyPrefix}:${ip}`;
  }

  function sweepExpired(now) {
    for (const [key, bucket] of buckets.entries()) {
      if (now >= bucket.resetAt) {
        buckets.delete(key);
      }
    }
    if (buckets.size > maxBuckets) {
      const overflow = buckets.size - maxBuckets;
      let removed = 0;
      for (const key of buckets.keys()) {
        buckets.delete(key);
        removed += 1;
        if (removed >= overflow) break;
      }
    }
  }

  return (req, res, next) => {
    const now = Date.now();
    if (buckets.size > maxBuckets / 2) {
      sweepExpired(now);
    }

    const key = getClientKey(req);
    let bucket = buckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    const remaining = Math.max(0, max - bucket.count);
    const resetSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(resetSeconds));

    if (bucket.count > max) {
      res.setHeader("Retry-After", String(resetSeconds));
      next(
        new TooManyRequestsError(
          `Rate limit exceeded. Please try again in ${resetSeconds}s.`,
          resetSeconds
        )
      );
      return;
    }

    next();
  };
}
