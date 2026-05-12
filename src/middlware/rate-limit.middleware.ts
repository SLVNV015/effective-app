import rateLimit from "express-rate-limit";

const isRateLimitDisabled = process.env.DISABLE_RATE_LIMIT === "true";

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isRateLimitDisabled ? 100000 : 5,
  message: {
    success: false,
    error: {
      message: "Too many authentication attempts, please try again later",
      code: "RATE_LIMIT_EXCEEDED",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  skip: () => isRateLimitDisabled,
});

export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: isRateLimitDisabled ? 100000 : 100,
  message: {
    success: false,
    error: {
      message: "Too many requests, please try again later",
      code: "RATE_LIMIT_EXCEEDED",
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => isRateLimitDisabled,
});
