import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../server/middleware/errors.js';

test('unexpected errors return JSON 500 without SQL, stack or secrets', async () => {
  const app = express();
  app.get('/failure', () => {
    throw new Error('postgresql://private:secret@database/customer');
  });
  app.use(errorHandler);
  const response = await request(app)
    .get('/failure')
    .expect(500)
    .expect('Content-Type', /json/);
  assert.deepEqual(response.body, {
    error: { code: 'INTERNAL_ERROR', message: 'Внутренняя ошибка сервера' },
  });
});

test('unexpected errors cannot expose details by setting status 500', async () => {
  const app = express();
  app.get('/failure', () => {
    throw Object.assign(new Error('private database credentials'), {
      status: 500,
    });
  });
  app.use(errorHandler);
  const response = await request(app).get('/failure').expect(500);
  assert.equal(response.body.error.code, 'INTERNAL_ERROR');
  assert.ok(!JSON.stringify(response.body).includes('credentials'));
});
