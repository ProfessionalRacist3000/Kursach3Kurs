import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import router from './routes/index.js';
import { csrfGuard } from './middleware/auth.js';
import { AppError, errorHandler } from './middleware/errors.js';
import { env } from './config/env.js';
export const app = express();
app.disable('x-powered-by');
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
        mediaSrc: ["'self'"],
        fontSrc: ["'self'"],
        frameSrc: ['https://janapost.com'],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: env.NODE_ENV === 'production' ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(
  '/api',
  rateLimit({
    windowMs: 60000,
    limit: 300,
    skip: () => env.NODE_ENV === 'test',
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
      error: { code: 'RATE_LIMIT', message: 'Слишком много запросов' },
    },
  }),
);
app.use(express.json({ limit: '64kb' }), cookieParser(), csrfGuard);
app.use(
  '/api',
  (_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  },
  router,
);
app.use('/api', (_req, _res, next) =>
  next(new AppError(404, 'NOT_FOUND', 'Маршрут не найден')),
);
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
if (existsSync(dist)) {
  app.use(express.static(dist));
  app.get('/{*path}', (_req, res) =>
    res.sendFile('index.html', { root: dist }),
  );
}
app.use((_req, _res, next) =>
  next(new AppError(404, 'NOT_FOUND', 'Маршрут не найден')),
);
app.use(errorHandler);
