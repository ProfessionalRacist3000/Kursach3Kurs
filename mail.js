import { createMailTransport } from '../config/smtp.js';
import { db } from '../config/db.js';
import { env } from '../config/env.js';
let running = false;
const transport = createMailTransport(env);
export function orderMail(order) {
  return {
    from: env.SMTP_FROM,
    to: env.ORDER_EMAIL_TO,
    replyTo: order.email,
    messageId: `<order-${order.id}@ashvein.local>`,
    subject: `AshVein — новый заказ ${order.id.slice(0, 8).toUpperCase()}`,
    text: [
      `Заказ: ${order.id}`,
      `Дата: ${order.createdAt.toISOString()}`,
      `Покупатель: ${order.customerName}`,
      `Email: ${order.email}`,
      `Телефон: ${order.phone}`,
      `Адрес: ${order.address}`,
      '',
      ...order.items.map(
        (i) =>
          `${i.name} / ${i.size} × ${i.quantity} — ${i.price * i.quantity} KZT`,
      ),
      '',
      `Итого: ${order.total} KZT`,
      `Комментарий: ${order.note || '—'}`,
      'Способ оплаты: при получении. Это уведомление о заказе, поступление денег не подтверждено.',
    ].join('\n'),
  };
}
export async function processEmailQueue() {
  if (!transport || running) return;
  running = true;
  try {
    const now = new Date(),
      stale = new Date(Date.now() - 120000);
    const orders = await db.order.findMany({
      where: {
        OR: [
          { emailStatus: 'pending', emailNextAttempt: { lte: now } },
          { emailStatus: 'sending', emailLockedAt: { lt: stale } },
        ],
      },
      include: { items: true },
      take: 10,
      orderBy: { createdAt: 'asc' },
    });
    for (const o of orders) {
      const locked = await db.order.updateMany({
        where: {
          id: o.id,
          OR: [
            { emailStatus: 'pending', emailNextAttempt: { lte: now } },
            { emailStatus: 'sending', emailLockedAt: { lt: stale } },
          ],
        },
        data: {
          emailStatus: 'sending',
          emailLockedAt: now,
          emailAttempts: { increment: 1 },
        },
      });
      if (!locked.count) continue;
      try {
        await transport.sendMail(orderMail(o));
        await db.order.update({
          where: { id: o.id },
          data: {
            emailStatus: 'sent',
            emailSentAt: new Date(),
            emailLockedAt: null,
          },
        });
      } catch {
        const attempts = o.emailAttempts + 1;
        await db.order.update({
          where: { id: o.id },
          data: {
            emailStatus: attempts >= 5 ? 'failed' : 'pending',
            emailLockedAt: null,
            emailNextAttempt: new Date(
              Date.now() + Math.min(3600000, 30000 * 2 ** attempts),
            ),
          },
        });
        console.error('Order email delivery failed', {
          orderId: o.id,
          attempt: attempts,
        });
      }
    }
  } finally {
    running = false;
  }
}
export async function retryEmail(id) {
  const result = await db.order.updateMany({
    where: { id, emailStatus: { in: ['pending', 'failed'] } },
    data: {
      emailStatus: 'pending',
      emailAttempts: 0,
      emailNextAttempt: new Date(),
    },
  });
  return result.count;
}
