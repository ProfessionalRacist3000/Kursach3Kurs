import { createHash } from 'node:crypto';
import { db } from '../config/db.js';
import { smsConfig } from '../config/sms.js';
import { AppError } from '../middleware/errors.js';
const include = {
  items: { include: { product: { select: { image: true, slug: true } } } },
};
export function view(order) {
  const {
    requestHash: _h,
    idempotencyKey: _k,
    emailLockedAt: _lock,
    emailNextAttempt: _next,
    smsNextAttempt: _smsNext,
    smsAttempts: _smsAttempts,
    ...safe
  } = order;
  return safe;
}
export async function placeOrder(user, data, key) {
  // Stable normalized payload for idempotent replay; client prices/owners are rejected by validation.
  const lines = new Map();
  for (const item of data.items) {
    const k = item.productId + ':' + item.size;
    const prior = lines.get(k);
    lines.set(k, { ...item, quantity: item.quantity + (prior?.quantity || 0) });
  }
  data = {
    ...data,
    items: [...lines.values()].sort((a, b) =>
      (a.productId + a.size).localeCompare(b.productId + b.size),
    ),
  };
  if (data.items.some((i) => i.quantity > 10))
    throw new AppError(400, 'QUANTITY_LIMIT', 'Максимум 10 одинаковых позиций');
  const hash = createHash('sha256').update(JSON.stringify(data)).digest('hex');
  const replay = (order) => {
    if (order.requestHash !== hash)
      throw new AppError(
        409,
        'IDEMPOTENCY_CONFLICT',
        'Этот ключ использован для другого заказа',
      );
    return { order: view(order), replayed: true };
  };
  const previous = await db.order.findUnique({
    where: { userId_idempotencyKey: { userId: user.id, idempotencyKey: key } },
    include,
  });
  if (previous) return replay(previous);
  try {
    const order = await db.$transaction(async (tx) => {
      const ids = [...new Set(data.items.map((i) => i.productId))].sort();
      const products = await tx.product.findMany({
        where: { id: { in: ids } },
      });
      const map = new Map(products.map((p) => [p.id, p]));
      const quantities = new Map();
      let total = 0;
      const items = data.items.map((i) => {
        const p = map.get(i.productId);
        if (!p)
          throw new AppError(
            404,
            'PRODUCT_NOT_FOUND',
            'Один из товаров больше не существует',
          );
        if (!p.sizes.includes(i.size))
          throw new AppError(
            400,
            'INVALID_SIZE',
            'Недоступный размер: ' + i.size,
          );
        quantities.set(p.id, (quantities.get(p.id) || 0) + i.quantity);
        total += p.price * i.quantity;
        return { ...i, name: p.name, price: p.price };
      });
      if (!Number.isSafeInteger(total) || total > 2147483647)
        throw new AppError(
          400,
          'TOTAL_LIMIT',
          'Сумма заказа превышает допустимый предел 2147483647 KZT',
        );
      // Conditional atomic decrements prevent overselling even across concurrent requests.
      for (const productId of ids) {
        const n = quantities.get(productId);
        const result = await tx.product.updateMany({
          where: { id: productId, stock: { gte: n } },
          data: { stock: { decrement: n } },
        });
        if (!result.count)
          throw new AppError(
            409,
            'OUT_OF_STOCK',
            'Недостаточно товара: ' + map.get(productId).name,
          );
      }
      return tx.order.create({
        data: {
          ...data,
          items: { create: items },
          userId: user.id,
          idempotencyKey: key,
          requestHash: hash,
          total,
          smsNextAttempt: smsConfig ? new Date() : null,
        },
        include,
      });
    });
    return { order: view(order), replayed: false };
  } catch (error) {
    if (error.code === 'P2002') {
      const found = await db.order.findUnique({
        where: {
          userId_idempotencyKey: { userId: user.id, idempotencyKey: key },
        },
        include,
      });
      if (found) return replay(found);
    }
    throw error;
  }
}
export async function listOrders(user, { page, limit }) {
  const where = user.role === 'admin' ? {} : { userId: user.id };
  const [orders, total] = await db.$transaction([
    db.order.findMany({
      where,
      include,
      orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
    db.order.count({ where }),
  ]);
  return {
    data: orders.map(view),
    meta: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}
export async function getOrder(user, id) {
  const o = await db.order.findFirst({
    where: { id, ...(user.role === 'admin' ? {} : { userId: user.id }) },
    include,
  });
  if (!o) throw new AppError(404, 'NOT_FOUND', 'Заказ не найден');
  return view(o);
}
const transitions = {
  new: ['confirmed', 'cancelled'],
  confirmed: ['shipped', 'cancelled'],
  shipped: ['completed'],
  completed: [],
  cancelled: [],
};
export async function changeStatus(id, status) {
  return db.$transaction(async (tx) => {
    const old = await tx.order.findUnique({ where: { id } });
    if (!old) throw new AppError(404, 'NOT_FOUND', 'Заказ не найден');
    if (!transitions[old.status].includes(status))
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        'Недопустимая смена статуса',
      );
    const changed = await tx.order.updateMany({
      where: { id, status: old.status },
      data: { status },
    });
    if (!changed.count)
      throw new AppError(
        409,
        'ORDER_CHANGED',
        'Заказ уже изменён. Обновите страницу',
      );
    if (status === 'cancelled') {
      const items = await tx.orderItem.findMany({ where: { orderId: id } });
      const counts = new Map();
      for (const i of items)
        counts.set(i.productId, (counts.get(i.productId) || 0) + i.quantity);
      for (const [productId, quantity] of [...counts].sort())
        await tx.product.update({
          where: { id: productId },
          data: { stock: { increment: quantity } },
        });
    }
    return view(await tx.order.findUnique({ where: { id }, include }));
  });
}
