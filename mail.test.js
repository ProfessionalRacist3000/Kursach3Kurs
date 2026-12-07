import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { SMTPServer } from 'smtp-server';

const received = [];
const smtp = new SMTPServer({
  disabledCommands: ['STARTTLS'],
  onAuth(auth, _session, callback) {
    if (
      auth.username !== 'sender@example.test' ||
      auth.password !== 'smtp-test-secret'
    )
      return callback(new Error('Invalid test credentials'));
    callback(null, { user: 'test-sender' });
  },
  onData(stream, _session, callback) {
    let body = '';
    stream.on('data', (chunk) => {
      body += chunk;
    });
    stream.on('end', () => {
      received.push(body);
      callback();
    });
  },
});
await new Promise((resolve) => smtp.listen(0, '127.0.0.1', resolve));
after(async () => {
  await new Promise((resolve) => smtp.close(resolve));
});

function checkMail(overrides = {}) {
  return new Promise((resolve, reject) => {
    const processHandle = spawn(process.execPath, ['scripts/mail-check.mjs'], {
      env: {
        ...process.env,
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: String(smtp.server.address().port),
        SMTP_SECURE: 'false',
        SMTP_USER: 'sender@example.test',
        SMTP_PASS: 'smtp-test-secret',
        SMTP_FROM: 'AshVein Store <sender@example.test>',
        ORDER_EMAIL_TO: 'inbox@example.test',
        ...overrides,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    processHandle.stdout.on('data', (chunk) => {
      output += chunk;
    });
    processHandle.stderr.on('data', (chunk) => {
      output += chunk;
    });
    processHandle.on('error', reject);
    processHandle.on('close', (code) => resolve({ code, output }));
  });
}

test('mail:check authenticates and delivers to the configured recipient', async () => {
  const result = await checkMail();
  assert.equal(result.code, 0, result.output);
  assert.equal(received.length, 1);
  assert.ok(received[0].includes('inbox@example.test'));
  assert.ok(!result.output.includes('smtp-test-secret'));
});

test('mail:check rejects incorrect credentials without exposing passwords', async () => {
  const result = await checkMail({ SMTP_PASS: 'wrong-test-password' });
  assert.equal(result.code, 1);
  assert.ok(result.output.includes('отклонил вход'));
  assert.ok(!result.output.includes('wrong-test-password'));
  assert.equal(received.length, 1);
});

test('mail:check reports missing settings instead of pretending to send', async () => {
  const result = await checkMail({ SMTP_HOST: '' });
  assert.equal(result.code, 1);
  assert.ok(result.output.includes('MAIL_SETUP.cmd'));
  assert.equal(received.length, 1);
});

test('order notification contains the recipient and complete purchase details', async () => {
  process.env.SMTP_HOST = '';
  process.env.ORDER_EMAIL_TO = 'ashveinofficial@gmail.com';
  const { orderMail } = await import('../server/services/mail.js');
  const message = orderMail({
    id: '11111111-1111-4111-8111-111111111111',
    createdAt: new Date('2026-12-02T00:00:00Z'),
    customerName: 'Тестовый покупатель',
    email: 'buyer@example.test',
    phone: '+7 000 000 00 00',
    address: 'Тестовый адрес, 1',
    note: 'Только проверка',
    total: 24000,
    items: [{ name: 'Футболка AshVein', size: 'M', quantity: 2, price: 12000 }],
  });
  assert.equal(message.to, 'ashveinofficial@gmail.com');
  assert.equal(message.replyTo, 'buyer@example.test');
  for (const fragment of [
    '11111111-1111-4111-8111-111111111111',
    'Тестовый покупатель',
    '+7 000 000 00 00',
    'Тестовый адрес, 1',
    'Футболка AshVein / M × 2 — 24000 KZT',
    'Итого: 24000 KZT',
    'Только проверка',
  ])
    assert.ok(message.text.includes(fragment));
});
