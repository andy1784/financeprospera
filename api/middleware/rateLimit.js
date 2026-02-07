const { RateLimiterMemory, RateLimiterRedis } = require('rate-limiter-flexible');

// Default rate limiter options
const defaultOpts = {
  points: 10, // Number of points
  duration: 60, // Per 60 seconds
};

// Create rate limiters for different endpoints
const rateLimiters = {
  // General API rate limiter
  general: new RateLimiterMemory({
    ...defaultOpts,
    points: 100, // 100 requests per minute
  }),

  // Kimi API specific rate limiter (more restrictive)
  kimi: new RateLimiterMemory({
    points: 10, // 10 requests per minute to Kimi API
    duration: 60,
  }),

  // Authentication rate limiter (prevent brute force)
  auth: new RateLimiterMemory({
    points: 5, // 5 attempts per minute
    duration: 60,
  }),

  // File upload rate limiter
  uploads: new RateLimiterMemory({
    points: 5, // 5 uploads per minute
    duration: 60,
  })
};

// Rate limiting middleware generator
const createRateLimiter = (limiterName, customOpts = {}) => {
  const limiter = rateLimiters[limiterName] || rateLimiters.general;

  return async (req, res, next) => {
    try {
      const key = req.ip; // Use IP as identifier
      await limiter.consume(key);
      next();
    } catch (rejRes) {
      res.status(429).json({
        success: false,
        message: 'Too Many Requests',
        retryAfter: Math.round(rejRes.msBeforeNext / 1000) || 1
      });
    }
  };
};

// Specific rate limiters
const generalRateLimit = createRateLimiter('general');
const kimiRateLimit = createRateLimiter('kimi');
const authRateLimit = createRateLimiter('auth');
const uploadRateLimit = createRateLimiter('uploads');

module.exports = {
  generalRateLimit,
  kimiRateLimit,
  authRateLimit,
  uploadRateLimit,
  createRateLimiter
};