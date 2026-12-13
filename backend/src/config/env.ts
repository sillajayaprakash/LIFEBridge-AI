import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  maxFileSizeMb: Number(process.env.MAX_FILE_SIZE_MB) || 15,
  uploadDir: path.resolve(process.cwd(), process.env.UPLOAD_DIR || 'uploads'),
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  geminiTimeoutMs: Number(process.env.GEMINI_TIMEOUT_MS) || 30000,
  filestackApiKey: process.env.FILESTACK_API_KEY || '',
  trustProxy:
    process.env.TRUST_PROXY !== undefined
      ? Number(process.env.TRUST_PROXY) || false
      : process.env.NODE_ENV === 'production'
      ? 1
      : false,
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
  rateLimitAnalyzeMax: Number(process.env.RATE_LIMIT_ANALYZE_MAX) || 15,
  rateLimitUploadMax: Number(process.env.RATE_LIMIT_UPLOAD_MAX) || 20,
};
