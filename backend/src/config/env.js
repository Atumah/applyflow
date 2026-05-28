import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, '../..');

const ollamaMode = process.env.OLLAMA_MODE === 'docker' ? 'docker' : 'host';
const inDocker = process.env.RUNNING_IN_DOCKER === 'true';
const ollamaBaseUrl =
  process.env.OLLAMA_BASE_URL ||
  (ollamaMode === 'docker'
    ? 'http://ollama:11434'
    : inDocker
      ? 'http://host.docker.internal:11434'
      : 'http://localhost:11434');

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 4005,
  databaseUrl: process.env.DATABASE_URL,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6383',
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5176',
  matchingMockMode: process.env.MATCHING_MOCK_MODE !== 'false',
  autoApplyMaxPerDay: Number(process.env.AUTO_APPLY_MAX_PER_DAY) || 5,
  autoApplyMinMatch: Number(process.env.AUTO_APPLY_MIN_MATCH_SCORE) || 0.55,
  ollamaMode,
  ollamaBaseUrl: ollamaBaseUrl.replace(/\/$/, ''),
  ollamaModel: process.env.OLLAMA_MODEL || 'llama3.2',
  ollamaTimeoutMs: Number(process.env.OLLAMA_TIMEOUT_MS) || 120000,
  uploadsDir: path.resolve(backendRoot, process.env.UPLOADS_DIR || 'uploads'),
  dossierTtlHours: Number(process.env.DOSSIER_TTL_HOURS) || 24,
  allowExtensionCors: process.env.ALLOW_EXTENSION_CORS === 'true',
  extensionPath: process.env.EXTENSION_PATH || path.resolve(backendRoot, '../extension'),
};
