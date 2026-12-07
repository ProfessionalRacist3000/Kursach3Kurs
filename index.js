import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/auth.js';
import * as catalog from '../controllers/catalog.js';
import * as orders from '../controllers/orders.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { db } from '../config/db.js';
import { env } from '../config/env.js';
const router = Router();
const authLimit = rateLimit({
  windowMs: 15 * 60000,
  limit: 30,
  skip: () => env.NODE_ENV === 'test',
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMIT',
      message: 'Слишком много попыток. Повторите позже',
    },
  },
});
router.get('/health', async (_req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ data: { status: 'ok' } });
});
router.post('/auth/register', authLimit, auth.register);
router.post('/auth/login', authLimit, auth.login);
router.get('/auth/me', requireAuth, auth.me);
router.post('/auth/logout', requireAuth, auth.logout);
router.get('/products', catalog.list);
router.get('/products/:id', catalog.detail);
router.post('/products', requireAuth, requireRole('admin'), catalog.create);
router.patch(
  '/products/:id',
  requireAuth,
  requireRole('admin'),
  catalog.update,
);
router.delete(
  '/products/:id',
  requireAuth,
  requireRole('admin'),
  catalog.remove,
);
router.get('/categories', catalog.categories);
router.get('/categories/:id', catalog.category);
router.post(
  '/categories',
  requireAuth,
  requireRole('admin'),
  catalog.createCategory,
);
router.patch(
  '/categories/:id',
  requireAuth,
  requireRole('admin'),
  catalog.updateCategory,
);
router.delete(
  '/categories/:id',
  requireAuth,
  requireRole('admin'),
  catalog.removeCategory,
);
router.post('/orders', requireAuth, orders.create);
router.get('/orders', requireAuth, orders.list);
router.get('/orders/:id', requireAuth, orders.detail);
router.patch(
  '/orders/:id/status',
  requireAuth,
  requireRole('admin'),
  orders.status,
);
router.post(
  '/orders/:id/retry-email',
  requireAuth,
  requireRole('admin'),
  orders.retry,
);
export default router;
