import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';

export const generalApiLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many requests. Please try again later.',
  },
});

export const analyzeLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitAnalyzeMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI analysis requests. Please wait before retrying.',
  },
});

export const uploadLimiter = rateLimit({
  windowMs: env.rateLimitWindowMs,
  max: env.rateLimitUploadMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many evidence upload requests. Please wait before retrying.',
  },
});
