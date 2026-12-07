import { processEmailQueue } from './services/mail.js';
import { db } from './config/db.js';
try {
  await processEmailQueue();
} finally {
  await db.$disconnect();
}
