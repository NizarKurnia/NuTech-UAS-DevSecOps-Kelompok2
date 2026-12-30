const express = require('express');
const client = require('prom-client');

const app = express();
app.use(express.json());

// --- Prometheus Metrics Setup ---
const register = new client.Registry();
client.collectDefaultMetrics({ register });

const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Durasi HTTP request dalam detik',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.3, 0.5, 1, 2],
  registers: [register],
});

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total HTTP request',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register],
});

const activeConnections = new client.Gauge({
  name: 'http_active_connections',
  help: 'Jumlah koneksi HTTP aktif',
  registers: [register],
});

// Middleware untuk logging terstruktur & Prometheus metrics
app.use((req, res, next) => {
  activeConnections.inc();
  const start = process.hrtime();

  res.on('finish', () => {
    activeConnections.dec();
    const diff = process.hrtime(start);
    const durationInSeconds = diff[0] + diff[1] / 1e9;
    const route = req.route ? req.route.path : req.path;

    httpRequestDuration
      .labels(req.method, route, res.statusCode)
      .observe(durationInSeconds);
    httpRequestsTotal.labels(req.method, route, res.statusCode).inc();

    const level = res.statusCode >= 500 ? 'ERROR' : res.statusCode >= 400 ? 'WARN' : 'INFO';
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        responseTimeMs: Number((durationInSeconds * 1000).toFixed(2)),
      })
    );
  });

  next();
});

// --- Data Katalog Sederhana ---
const products = [
  { id: 1, name: 'Laptop NuBook Pro', price: 12500000, stock: 10 },
  { id: 2, name: 'Mechanical Keyboard', price: 750000, stock: 25 },
  { id: 3, name: 'Wireless Mouse', price: 350000, stock: 40 },
];
const orders = [];

// --- Routes ---
app.get('/', (req, res) => {
  res.status(200).send(`
    <h1>NuTech Digital E-Commerce</h1>
    <p>Environment: ${process.env.DEPLOY_ENV || 'local'}</p>
    <ul>
      <li><a href="/api/products">Lihat Produk (JSON)</a></li>
      <li><a href="/health">Health Check</a></li>
      <li><a href="/metrics">Prometheus Metrics</a></li>
    </ul>
  `);
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    env: process.env.DEPLOY_ENV || 'local',
    version: process.env.APP_VERSION || '1.0.0',
  });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.get('/api/products', (req, res) => {
  res.status(200).json({ data: products });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) {
    return res.status(404).json({ error: 'Produk tidak ditemukan' });
  }
  return res.status(200).json({ data: product });
});

app.post('/api/orders', (req, res) => {
  const { productId, quantity } = req.body;
  const product = products.find((p) => p.id === Number(productId));

  if (!product) {
    return res.status(404).json({ error: 'Produk tidak ditemukan' });
  }
  if (!quantity || quantity <= 0 || quantity > product.stock) {
    return res.status(400).json({ error: 'Jumlah pesanan tidak valid atau stok kurang' });
  }

  product.stock -= quantity;
  const order = {
    id: orders.length + 1,
    productId: product.id,
    quantity,
    totalPrice: product.price * quantity,
  };
  orders.push(order);

  return res.status(201).json({ message: 'Pesanan berhasil dibuat', data: order });
});

// Endpoint khusus untuk simulasi error 500 saat demo Kibana & Prometheus Alert
app.get('/api/simulate-error', (req, res) => {
  res.status(500).json({ error: 'Simulated Internal Server Error' });
});

module.exports = app;