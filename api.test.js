import 'dotenv/config';
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { SMTPServer } from 'smtp-server';
if (
  process.env.NODE_ENV !== 'test' ||
  !new URL(process.env.DATABASE_URL).pathname.endsWith('_test')
)
  throw new Error('Isolated test database required');
process.env.SMTP_HOST = '127.0.0.1';
process.env.SMTP_SECURE = 'false';
process.env.SMTP_USER = '';
process.env.SMTP_PASS = '';
process.env.ORDER_EMAIL_TO = 'inbox@example.test';
const messages = [];
let rejectMail = false;
const smtp = new SMTPServer({
  authOptional: true,
  disabledCommands: ['STARTTLS'],
  onData(stream, _session, callback) {
    let body = '';
    stream.on('data', (b) => {
      body += b;
    });
    stream.on('end', () => {
      if (rejectMail)
        return callback(new Error('Temporary local SMTP failure'));
      messages.push(body);
      callback();
    });
  },
});
await new Promise((resolve) => smtp.listen(0, '127.0.0.1', resolve));
process.env.SMTP_PORT = String(smtp.server.address().port);
const { app } = await import('../server/app.js');
const { db } = await import('../server/config/db.js');
const { processEmailQueue } = await import('../server/services/mail.js');
const prefix = 'qa-' + randomUUID().slice(0, 8),
  password = 'Integration-Test-Password-2026';
const users = [],
  products = [],
  categories = [];
let adminToken, userToken, otherToken, category, product, orderId;
const auth = (t) => ({ Authorization: 'Bearer ' + t });
after(async () => {
  const owned = await db.order.findMany({
    where: { userId: { in: users } },
    select: { id: true },
  });
  await db.order.deleteMany({ where: { id: { in: owned.map((o) => o.id) } } });
  await db.product.deleteMany({ where: { id: { in: products } } });
  await db.category.deleteMany({ where: { id: { in: categories } } });
  await db.user.deleteMany({ where: { id: { in: users } } });
  await db.$disconnect();
  await new Promise((resolve) => smtp.close(resolve));
});
test('AshVein API: persistent CRUD, roles, orders and local SMTP', async (t) => {
  await t.test('database health', async () => {
    await request(app).get('/api/health').expect(200);
  });
  await t.test('register user, hash password, unique email', async () => {
    const body = { name: 'QA User', email: prefix + '@example.test', password };
    const r = await request(app)
      .post('/api/auth/register')
      .send(body)
      .expect(201);
    users.push(r.body.data.user.id);
    userToken = r.body.data.token;
    assert.equal(r.body.data.user.role, 'user');
    assert.ok(!JSON.stringify(r.body).includes('passwordHash'));
    const saved = await db.user.findUnique({ where: { id: users[0] } });
    assert.notEqual(saved.passwordHash, password);
    assert.ok(await bcrypt.compare(password, saved.passwordHash));
    await request(app).post('/api/auth/register').send(body).expect(409);
  });
  await t.test('registration cannot assign admin', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Hacker',
        email: prefix + 'h@example.test',
        password,
        role: 'admin',
      })
      .expect(400);
  });
  await t.test('login and wrong password', async () => {
    const r = await request(app)
      .post('/api/auth/login')
      .send({ email: prefix + '@example.test', password })
      .expect(200);
    userToken = r.body.data.token;
    await request(app)
      .post('/api/auth/login')
      .send({ email: prefix + '@example.test', password: 'wrong' })
      .expect(401);
  });
  await t.test('prepare isolated admin and second user', async () => {
    const admin = await db.user.create({
      data: {
        name: 'QA Admin',
        email: prefix + 'a@example.test',
        role: 'admin',
        passwordHash: await bcrypt.hash(password, 12),
      },
    });
    users.push(admin.id);
    adminToken = (
      await request(app)
        .post('/api/auth/login')
        .send({ email: admin.email, password })
        .expect(200)
    ).body.data.token;
    const second = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: prefix + '2@example.test', password })
      .expect(201);
    users.push(second.body.data.user.id);
    otherToken = second.body.data.token;
  });
  await t.test('401 anonymous and invalid JWT, 403 user', async () => {
    await request(app).post('/api/products').send({}).expect(401);
    await request(app).get('/api/auth/me').set(auth('broken')).expect(401);
    await request(app)
      .post('/api/products')
      .set(auth(userToken))
      .send({})
      .expect(403);
  });
  await t.test('category create and related read', async () => {
    category = (
      await request(app)
        .post('/api/categories')
        .set(auth(adminToken))
        .send({ name: prefix, slug: prefix })
        .expect(201)
    ).body.data;
    categories.push(category.id);
    await request(app)
      .get('/api/categories/' + category.id)
      .expect(200);
  });
  await t.test(
    'product create, database persistence, category include',
    async () => {
      product = (
        await request(app)
          .post('/api/products')
          .set(auth(adminToken))
          .send({
            name: prefix,
            slug: prefix,
            description: 'QA product description',
            price: 12000,
            stock: 5,
            sizes: ['M', 'L'],
            image: '/media/tee.svg',
            categoryId: category.id,
            featured: true,
          })
          .expect(201)
      ).body.data;
      products.push(product.id);
      assert.equal(product.category.id, category.id);
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).price,
        12000,
      );
      const read = await request(app)
        .get('/api/products/' + product.id)
        .expect(200);
      assert.equal(read.body.data.name, prefix);
      assert.equal(read.body.data.featured, true);
    },
  );
  await t.test('search and pagination', async () => {
    const r = await request(app)
      .get('/api/products?q=' + prefix + '&limit=1&page=1&sort=price-asc')
      .expect(200);
    assert.equal(r.body.meta.total, 1);
    assert.equal(r.body.data[0].id, product.id);
  });
  await t.test(
    'PostgreSQL JSONB sizes survive database and HTTP reads',
    async () => {
      const stored = await db.product.findUnique({ where: { id: product.id } });
      assert.ok(Array.isArray(stored.sizes));
      assert.deepEqual(stored.sizes, ['M', 'L']);
      const r = await request(app)
        .get('/api/products/' + product.id)
        .expect(200);
      assert.deepEqual(r.body.data.sizes, ['M', 'L']);
      assert.equal(r.body.data.id.length, 36);
    },
  );
  await t.test(
    'PostgreSQL search ignores case and preserves Unicode text',
    async () => {
      const text = 'Эмоции AshVein 🖤';
      await db.product.update({
        where: { id: product.id },
        data: { description: text },
      });
      const r = await request(app)
        .get('/api/products?q=' + encodeURIComponent('ЭМОЦИИ'))
        .expect(200);
      assert.equal(
        r.body.data.find((p) => p.id === product.id)?.description,
        text,
      );
      const upper = await request(app)
        .get('/api/products?q=' + prefix.toUpperCase())
        .expect(200);
      assert.ok(upper.body.data.some((p) => p.id === product.id));
      await db.product.update({
        where: { id: product.id },
        data: { description: 'QA product description' },
      });
    },
  );
  await t.test(
    'PostgreSQL CHECK rejects negative stock outside HTTP validation',
    async () => {
      await assert.rejects(
        db.product.update({ where: { id: product.id }, data: { stock: -1 } }),
      );
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).stock,
        5,
      );
    },
  );
  await t.test('partial update persists, omitted fields survive', async () => {
    const r = await request(app)
      .patch('/api/products/' + product.id)
      .set(auth(adminToken))
      .send({ price: 13000 })
      .expect(200);
    assert.equal(r.body.data.price, 13000);
    assert.equal(r.body.data.name, prefix);
    assert.equal(r.body.data.featured, true);
    assert.equal(
      (await request(app).get('/api/products/' + product.id)).body.data.price,
      13000,
    );
  });
  await t.test(
    '400 invalid values, ID, pagination, JSON, empty patch',
    async () => {
      await request(app).get('/api/products/not-a-uuid').expect(400);
      await request(app).get('/api/products?page=0').expect(400);
      for (const body of [
        {},
        { price: -1 },
        { price: '12000' },
        { unknown: true },
      ])
        await request(app)
          .patch('/api/products/' + product.id)
          .set(auth(adminToken))
          .send(body)
          .expect(400);
      await request(app)
        .post('/api/auth/login')
        .set('Content-Type', 'application/json')
        .send('{broken')
        .expect(400);
    },
  );
  await t.test('404 unknown product', async () => {
    await request(app)
      .get('/api/products/' + randomUUID())
      .expect(404);
  });
  await t.test('409 uniqueness and protected category', async () => {
    await request(app)
      .patch('/api/categories/' + category.id)
      .set(auth(adminToken))
      .send({ name: prefix + ' edited' })
      .expect(200);
    await request(app)
      .post('/api/categories')
      .set(auth(adminToken))
      .send({ name: prefix, slug: prefix })
      .expect(409);
    await request(app)
      .delete('/api/categories/' + category.id)
      .set(auth(adminToken))
      .expect(409);
  });
  const checkout = () => ({
    customerName: 'QA Buyer',
    email: prefix + '@example.test',
    phone: '+7 777 123 45 67',
    address: 'Almaty, Test Street 12',
    note: 'SMTP test only',
    items: [{ productId: product.id, size: 'M', quantity: 2 }],
  });
  await t.test('checkout rejects client owner and bad size', async () => {
    const headers = { ...auth(userToken), 'Idempotency-Key': randomUUID() };
    await request(app)
      .post('/api/orders')
      .set(headers)
      .send({ ...checkout(), userId: users[2] })
      .expect(400);
    await request(app)
      .post('/api/orders')
      .set(headers)
      .send({
        ...checkout(),
        items: [{ productId: product.id, size: 'XS', quantity: 1 }],
      })
      .expect(400);
    assert.equal(
      (await db.product.findUnique({ where: { id: product.id } })).stock,
      5,
    );
  });
  let key;
  await t.test('checkout uses server prices and atomic stock', async () => {
    key = randomUUID();
    const r = await request(app)
      .post('/api/orders')
      .set({ ...auth(userToken), 'Idempotency-Key': key })
      .send(checkout())
      .expect(201);
    orderId = r.body.data.id;
    assert.equal(r.body.data.total, 26000);
    assert.equal(r.body.data.userId, users[0]);
    assert.equal(
      (await db.product.findUnique({ where: { id: product.id } })).stock,
      3,
    );
  });
  await t.test(
    'idempotency returns same order and detects conflict',
    async () => {
      const r = await request(app)
        .post('/api/orders')
        .set({ ...auth(userToken), 'Idempotency-Key': key })
        .send(checkout())
        .expect(200);
      assert.equal(r.body.data.id, orderId);
      await request(app)
        .post('/api/orders')
        .set({ ...auth(userToken), 'Idempotency-Key': key })
        .send({ ...checkout(), note: 'changed' })
        .expect(409);
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).stock,
        3,
      );
    },
  );
  await t.test('ownership isolation and admin-only status', async () => {
    await request(app)
      .get('/api/orders/' + orderId)
      .set(auth(otherToken))
      .expect(404);
    const r = await request(app)
      .get('/api/orders')
      .set(auth(otherToken))
      .expect(200);
    assert.equal(r.body.meta.total, 0);
    await request(app)
      .patch('/api/orders/' + orderId + '/status')
      .set(auth(userToken))
      .send({ status: 'confirmed' })
      .expect(403);
    await request(app)
      .get('/api/orders/' + orderId)
      .set(auth(adminToken))
      .expect(200);
  });
  await t.test('protected product and immutable price snapshot', async () => {
    await request(app)
      .delete('/api/products/' + product.id)
      .set(auth(adminToken))
      .expect(409);
    await request(app)
      .patch('/api/products/' + product.id)
      .set(auth(adminToken))
      .send({ price: 20000 })
      .expect(200);
    const r = await request(app)
      .get('/api/orders/' + orderId)
      .set(auth(userToken))
      .expect(200);
    assert.equal(r.body.data.items[0].price, 13000);
  });
  await t.test('local SMTP delivery and outbox sent state', async () => {
    await processEmailQueue();
    assert.equal(messages.length, 1);
    assert.ok(messages[0].includes(orderId));
    assert.ok(messages[0].includes('inbox@example.test'));
    assert.equal(
      (await db.order.findUnique({ where: { id: orderId } })).emailStatus,
      'sent',
    );
    await processEmailQueue();
    assert.equal(messages.length, 1);
    await request(app)
      .post('/api/orders/' + orderId + '/retry-email')
      .set(auth(adminToken))
      .expect(409);
  });
  await t.test(
    'status transitions and one-time stock restoration',
    async () => {
      await request(app)
        .patch('/api/orders/' + orderId + '/status')
        .set(auth(adminToken))
        .send({ status: 'completed' })
        .expect(409);
      await request(app)
        .patch('/api/orders/' + orderId + '/status')
        .set(auth(adminToken))
        .send({ status: 'cancelled' })
        .expect(200);
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).stock,
        5,
      );
      await request(app)
        .patch('/api/orders/' + orderId + '/status')
        .set(auth(adminToken))
        .send({ status: 'cancelled' })
        .expect(409);
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).stock,
        5,
      );
    },
  );
  await t.test('concurrent buyers cannot oversell last item', async () => {
    await db.product.update({ where: { id: product.id }, data: { stock: 1 } });
    const body = {
      ...checkout(),
      items: [{ productId: product.id, size: 'M', quantity: 1 }],
    };
    const r = await Promise.all(
      [userToken, otherToken].map((token) =>
        request(app)
          .post('/api/orders')
          .set({ ...auth(token), 'Idempotency-Key': randomUUID() })
          .send(body),
      ),
    );
    assert.deepEqual(r.map((x) => x.status).sort(), [201, 409]);
    assert.equal(
      (await db.product.findUnique({ where: { id: product.id } })).stock,
      0,
    );
  });
  await t.test(
    'SMTP failure keeps order and supports queued retry',
    async () => {
      const pending = await db.order.findFirst({
        where: { userId: { in: users }, emailStatus: 'pending' },
      });
      assert.ok(pending);
      rejectMail = true;
      await processEmailQueue();
      const failed = await db.order.findUnique({ where: { id: pending.id } });
      assert.equal(failed.emailStatus, 'pending');
      assert.equal(failed.emailAttempts, 1);
      rejectMail = false;
      await request(app)
        .post('/api/orders/' + pending.id + '/retry-email')
        .set(auth(adminToken))
        .expect(200);
      await processEmailQueue();
      assert.equal(
        (await db.order.findUnique({ where: { id: pending.id } })).emailStatus,
        'sent',
      );
    },
  );
  await t.test(
    'concurrent identical idempotency keys create one order',
    async () => {
      await db.product.update({
        where: { id: product.id },
        data: { stock: 10 },
      });
      const k = randomUUID();
      const r = await Promise.all(
        [1, 2].map(() =>
          request(app)
            .post('/api/orders')
            .set({ ...auth(userToken), 'Idempotency-Key': k })
            .send(checkout()),
        ),
      );
      assert.deepEqual(r.map((x) => x.status).sort(), [200, 201]);
      assert.equal(r[0].body.data.id, r[1].body.data.id);
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).stock,
        8,
      );
    },
  );
  await t.test('cookie CSRF and origin checks', async () => {
    const agent = request.agent(app);
    await agent
      .post('/api/auth/login')
      .send({ email: prefix + '@example.test', password })
      .expect(200);
    await agent.post('/api/auth/logout').send({}).expect(403);
    await agent
      .post('/api/auth/logout')
      .set('X-Requested-With', 'AshVein')
      .send({})
      .expect(200);
    await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://hostile.example')
      .send({ email: prefix + '@example.test', password })
      .expect(403);
  });
  await t.test('logout revokes all previous tokens', async () => {
    await request(app).get('/api/auth/me').set(auth(userToken)).expect(401);
  });
  await t.test('expired and malformed signed JWTs return 401', async () => {
    for (const payload of [
      { sub: 'invalid', version: 0 },
      { sub: users[2] },
      { version: 0 },
    ]) {
      const token = jwt.sign(payload, process.env.JWT_SECRET, {
        algorithm: 'HS256',
        issuer: 'ashvein-api',
        audience: 'ashvein-store',
      });
      await request(app).get('/api/auth/me').set(auth(token)).expect(401);
    }
    const token = jwt.sign({ version: 0 }, process.env.JWT_SECRET, {
      subject: users[2],
      expiresIn: -1,
      issuer: 'ashvein-api',
      audience: 'ashvein-store',
    });
    await request(app).get('/api/auth/me').set(auth(token)).expect(401);
  });
  await t.test(
    'all administrative mutations enforce guest and user roles',
    async () => {
      for (const [method, path] of [
        ['post', '/products'],
        ['patch', '/products/' + product.id],
        ['delete', '/products/' + product.id],
        ['post', '/categories'],
        ['patch', '/categories/' + category.id],
        ['delete', '/categories/' + category.id],
        ['patch', '/orders/' + orderId + '/status'],
        ['post', '/orders/' + orderId + '/retry-email'],
      ]) {
        await request(app)[method]('/api' + path)
          .send({})
          .expect(401);
        await request(app)[method]('/api' + path)
          .set(auth(otherToken))
          .send({})
          .expect(403);
      }
      for (const path of ['/orders', '/orders/' + orderId, '/auth/me'])
        await request(app)
          .get('/api' + path)
          .expect(401);
      await request(app).post('/api/orders').send({}).expect(401);
    },
  );
  await t.test(
    'related category read contains persisted products',
    async () => {
      const r = await request(app)
        .get('/api/categories/' + category.id)
        .expect(200);
      assert.ok(r.body.data.products.some((p) => p.id === product.id));
      const categories = await request(app).get('/api/categories').expect(200);
      assert.equal(
        categories.body.data.find((c) => c.id === category.id)._count.products,
        1,
      );
    },
  );
  await t.test(
    'invalid category, missing key and spoofed price are rejected',
    async () => {
      await request(app)
        .patch('/api/products/' + product.id)
        .set(auth(adminToken))
        .send({ categoryId: randomUUID() })
        .expect(400);
      await request(app)
        .post('/api/orders')
        .set(auth(otherToken))
        .send(checkout())
        .expect(400);
      await request(app)
        .post('/api/orders')
        .set({ ...auth(otherToken), 'Idempotency-Key': randomUUID() })
        .send({ ...checkout(), total: 1 })
        .expect(400);
      await request(app)
        .post('/api/orders')
        .set({ ...auth(otherToken), 'Idempotency-Key': randomUUID() })
        .send({
          ...checkout(),
          items: [{ productId: product.id, size: 'M', quantity: 1, price: 1 }],
        })
        .expect(400);
    },
  );
  await t.test(
    'failed multi-product checkout rolls back every stock decrement',
    async () => {
      const second = await db.product.create({
        data: {
          name: prefix + ' rollback',
          slug: prefix + '-rollback',
          description: 'Transaction rollback fixture',
          price: 100,
          stock: 0,
          sizes: ['ONE'],
          image: '/media/tee.svg',
          categoryId: category.id,
        },
      });
      products.push(second.id);
      const before = await db.product.findUnique({ where: { id: product.id } });
      const count = await db.order.count({ where: { userId: users[2] } });
      await request(app)
        .post('/api/orders')
        .set({ ...auth(otherToken), 'Idempotency-Key': randomUUID() })
        .send({
          ...checkout(),
          items: [
            { productId: product.id, size: 'M', quantity: 1 },
            { productId: second.id, size: 'ONE', quantity: 1 },
          ],
        })
        .expect(409);
      assert.equal(
        (await db.product.findUnique({ where: { id: product.id } })).stock,
        before.stock,
      );
      assert.equal(
        await db.order.count({ where: { userId: users[2] } }),
        count,
      );
    },
  );
  await t.test(
    'admin advances a valid order through confirmed, shipped, completed',
    async () => {
      const r = await request(app)
        .post('/api/orders')
        .set({ ...auth(otherToken), 'Idempotency-Key': randomUUID() })
        .send({
          ...checkout(),
          items: [{ productId: product.id, size: 'M', quantity: 1 }],
        })
        .expect(201);
      for (const status of ['confirmed', 'shipped', 'completed']) {
        const updated = await request(app)
          .patch('/api/orders/' + r.body.data.id + '/status')
          .set(auth(adminToken))
          .send({ status })
          .expect(200);
        assert.equal(updated.body.data.status, status);
      }
      await request(app)
        .patch('/api/orders/' + r.body.data.id + '/status')
        .set(auth(adminToken))
        .send({ status: 'cancelled' })
        .expect(409);
      const me = await request(app)
        .get('/api/auth/me')
        .set(auth(otherToken))
        .expect(200);
      assert.ok(!JSON.stringify(me.body).includes('passwordHash'));
      const all = await request(app)
        .get('/api/orders')
        .set(auth(adminToken))
        .expect(200);
      assert.ok(all.body.data.some((o) => o.id === r.body.data.id));
    },
  );
  await t.test(
    'order total overflow returns 400 and leaves stock unchanged',
    async () => {
      const fixtures = [];
      for (let n = 0; n < 3; n++) {
        const p = await db.product.create({
          data: {
            name: prefix + ' limit ' + n,
            slug: prefix + '-limit-' + n,
            description: 'Total overflow fixture',
            price: 10000000,
            stock: 100,
            sizes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
            image: '/media/tee.svg',
            categoryId: category.id,
          },
        });
        products.push(p.id);
        fixtures.push(p);
      }
      const items = fixtures.flatMap((p) =>
        p.sizes.map((size) => ({ productId: p.id, size, quantity: 10 })),
      );
      const r = await request(app)
        .post('/api/orders')
        .set({ ...auth(otherToken), 'Idempotency-Key': randomUUID() })
        .send({ ...checkout(), items })
        .expect(400);
      assert.equal(r.body.error.code, 'TOTAL_LIMIT');
      for (const p of fixtures)
        assert.equal(
          (await db.product.findUnique({ where: { id: p.id } })).stock,
          100,
        );
    },
  );
  await t.test(
    'unknown API route is JSON 404 and oversized JSON is 413',
    async () => {
      await request(app)
        .get('/api/absent')
        .expect(404)
        .expect('Content-Type', /json/);
      await request(app)
        .post('/api/auth/login')
        .send({ email: 'a'.repeat(70000) })
        .expect(413);
    },
  );
  await t.test('delete lifecycle: 204 then 404', async () => {
    const p = await db.product.create({
      data: {
        name: prefix + ' delete',
        slug: prefix + '-delete',
        description: 'Delete lifecycle fixture',
        price: 10,
        stock: 1,
        sizes: ['ONE'],
        image: '/media/tee.svg',
        categoryId: category.id,
      },
    });
    products.push(p.id);
    await request(app)
      .delete('/api/products/' + p.id)
      .set(auth(adminToken))
      .expect(204);
    await request(app)
      .get('/api/products/' + p.id)
      .expect(404);
  });
  await t.test('category delete lifecycle', async () => {
    const c = (
      await request(app)
        .post('/api/categories')
        .set(auth(adminToken))
        .send({ name: prefix + ' temp', slug: prefix + '-temp' })
        .expect(201)
    ).body.data;
    categories.push(c.id);
    await request(app)
      .delete('/api/categories/' + c.id)
      .set(auth(adminToken))
      .expect(204);
    await request(app)
      .get('/api/categories/' + c.id)
      .expect(404);
  });
});
