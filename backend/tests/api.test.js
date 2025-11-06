import request from 'supertest';
import { createApp } from '../src/app.js';
import { seedProducts } from '../src/db.js';

describe('API', () => {
  let app;
  beforeAll(() => {
    process.env.NODE_ENV = 'test';
    app = createApp();
    seedProducts();
  });

  test('GET /api/products returns products', async () => {
    const res = await request(app).get('/api/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(5);
  });

  test('Cart add/get/delete flow and checkout', async () => {
    // empty cart
    let res = await request(app).get('/api/cart');
    expect(res.status).toBe(200);
    expect(res.body.items).toEqual([]);

    // add
    res = await request(app).post('/api/cart').send({ productId: 1, qty: 2 });
    expect([200,201]).toContain(res.status);
    const cartItemId = res.body.id;

    // get cart
    res = await request(app).get('/api/cart');
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBe(1);
    expect(res.body.total).toBeGreaterThan(0);

    // delete item
    let del = await request(app).delete(`/api/cart/${cartItemId}`);
    expect(del.status).toBe(204);

    // add again and checkout
    await request(app).post('/api/cart').send({ productId: 2, qty: 1 });
    const checkout = await request(app).post('/api/checkout').send({ name: 'Test', email: 'a@b.com' });
    expect(checkout.status).toBe(200);
    expect(checkout.body).toHaveProperty('total');
    expect(checkout.body).toHaveProperty('timestamp');

    // cart should be empty now
    res = await request(app).get('/api/cart');
    expect(res.body.items).toEqual([]);
  });
});
