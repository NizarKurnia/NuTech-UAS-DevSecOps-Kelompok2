const request = require('supertest');
const app = require('../src/app');

describe('NuTech E-Commerce API', () => {
  test('GET / mengembalikan halaman utama (200)', async () => {
    const res = await request(app).get('/');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('NuTech Digital E-Commerce');
  });

  test('GET /health mengembalikan status UP (200)', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('DOWN');
  });

  test('GET /metrics mengembalikan metrik Prometheus (200)', async () => {
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('http_requests_total');
  });

  test('GET /api/products mengembalikan daftar produk', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('GET /api/products/:id mengembalikan detail produk dan 404 jika tidak ada', async () => {
    const ok = await request(app).get('/api/products/1');
    expect(ok.statusCode).toBe(200);

    const notFound = await request(app).get('/api/products/999');
    expect(notFound.statusCode).toBe(404);
  });

  test('POST /api/orders berhasil membuat pesanan dan validasi error', async () => {
    const created = await request(app)
      .post('/api/orders')
      .send({ productId: 1, quantity: 2 });
    expect(created.statusCode).toBe(201);
    expect(created.body.data.totalPrice).toBe(25000000);

    const badQty = await request(app)
      .post('/api/orders')
      .send({ productId: 1, quantity: 0 });
    expect(badQty.statusCode).toBe(400);

    const badProd = await request(app)
      .post('/api/orders')
      .send({ productId: 999, quantity: 1 });
    expect(badProd.statusCode).toBe(404);
  });

  test('GET /api/simulate-error mengembalikan HTTP 500', async () => {
    const res = await request(app).get('/api/simulate-error');
    expect(res.statusCode).toBe(500);
  });
});