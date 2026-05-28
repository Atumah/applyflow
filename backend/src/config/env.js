import dotenv from 'dotenv';
dotenv.config();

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
};
