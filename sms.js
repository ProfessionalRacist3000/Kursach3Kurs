import { db } from '../config/db.js';
import { sendSms, smsConfig } from '../config/sms.js';

let running = false;

export async function processSmsQueue() {
  if (!smsConfig || running) return;
  running = true;
  try {
    const due = { lte: new Date() };
    const orders = await db.order.findMany({
      where: { smsNextAttempt: due },
      select: { id: true, total: true, smsAttempts: true },
      orderBy: { smsNextAttempt: 'asc' },
      take: 10,
    });
    for (const order of orders) {
      // Claim before sending. An ambiguous provider response must not cause a second SMS.
      const claim = await db.order.updateMany({
        where: { id: order.id, smsNextAttempt: due, smsAttempts: order.smsAttempts },
        data: { smsNextAttempt: null, smsAttempts: { increment: 1 } },
      });
      if (!claim.count) continue;

      const attempt = order.smsAttempts + 1;
      try {
        await sendSms(`AshVein: новый заказ ${order.id.slice(0, 8).toUpperCase()}, ${order.total} KZT.`);
      } catch (error) {
        console.error('Order SMS delivery failed', { orderId: order.id, attempt });
        if (error.retryable && attempt < 5) {
          await db.order.update({
            where: { id: order.id },
            data: { smsNextAttempt: new Date(Date.now() + 30000 * 2 ** attempt) },
          });
        }
      }
    }
  } finally {
    running = false;
  }
}
