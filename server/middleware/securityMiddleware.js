/**
 * Security middleware:
 * 1. Sliding-window rate limiter for sensitive auth endpoints (login/register).
 * 2. Request input sanitizer preventing MongoDB operator injection ($gt, $where, etc.).
 */

function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 30, message } = {}) {
  const hits = new Map();

  // Periodically prune expired entries to prevent memory leaks.
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (entry.resetAt <= now) {
        hits.delete(key);
      }
    }
  }, Math.min(windowMs, 60 * 1000));
  if (typeof timer.unref === 'function') timer.unref();

  return (req, res, next) => {
    // Allow integration tests to override max via env when needed, while still testing rate limits explicitly.
    const effectiveMax = Number(process.env.AUTH_RATE_LIMIT_MAX) || max;
    const key = `${req.ip || req.socket?.remoteAddress || 'unknown'}:${req.baseUrl}${req.path}`;
    const now = Date.now();

    let record = hits.get(key);
    if (!record || record.resetAt <= now) {
      record = { count: 0, resetAt: now + windowMs };
      hits.set(key, record);
    }

    record.count += 1;

    res.setHeader('X-RateLimit-Limit', String(effectiveMax));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, effectiveMax - record.count)));
    res.setHeader('X-RateLimit-Reset', String(Math.ceil(record.resetAt / 1000)));

    if (record.count > effectiveMax) {
      return res.status(429).json({
        message:
          message ||
          'Too many authentication attempts from this IP. Please try again after a few minutes.',
      });
    }

    next();
  };
}

function sanitizeValue(value) {
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const cleaned = {};
    for (const [k, v] of Object.entries(value)) {
      // Strip keys starting with '$' or containing '.' to prevent MongoDB operator injection.
      if (k.startsWith('$') || k.includes('.')) {
        continue;
      }
      cleaned[k] = sanitizeValue(v);
    }
    return cleaned;
  }
  if (typeof value === 'string') {
    return value.trim();
  }
  return value;
}

function sanitizeRequest(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeValue(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeValue(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeValue(req.params);
  }
  next();
}

module.exports = { createRateLimiter, sanitizeRequest, sanitizeValue };
