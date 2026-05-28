import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/db.js';

async function start() {
  await prisma.$connect();
  app.listen(env.port, () => {
    if (env.nodeEnv === 'development') {
      console.log(`ApplyFlow API listening on http://localhost:${env.port}`);
    }
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
