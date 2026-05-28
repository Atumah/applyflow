import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(helmet());
const corsOrigin = env.allowExtensionCors
  ? [env.corsOrigin, /^chrome-extension:\/\/.*/]
  : env.corsOrigin;
app.use(cors({ origin: corsOrigin, credentials: true }));
app.use(morgan(env.nodeEnv === 'development' ? 'dev' : 'combined'));
app.use(express.json({ limit: '2mb' }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

app.use('/api', routes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
