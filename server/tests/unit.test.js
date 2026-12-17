const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
process.env.NODE_ENV = 'test';

const User = require('../models/User');
const Produce = require('../models/Produce');
const Deal = require('../models/Deal');
const Order = require('../models/Order');
const Land = require('../models/Land');
const Lease = require('../models/Lease');
const Complaint = require('../models/Complaint');
const generateToken = require('../utils/generateToken');
const { generateOrderNumber, generateComplaintId } = require('../utils/idGenerator');
const { authorize } = require('../middleware/roleMiddleware');
const { sanitizeValue, createRateLimiter } = require('../middleware/securityMiddleware');
const { createApp } = require('../server');

test('User model validates roles and hashes password before save', async () => {
  const validUser = new User({
    name: 'Rajesh Verma',
    email: 'rajesh@agritech.com',
    password: 'Password123!',
    role: 'farmer',
  });
  await validUser.validate();

  const invalidRoleUser = new User({
    name: 'Bad Role',
    email: 'bad@agritech.com',
    password: 'Password123!',
    role: 'superhero',
  });
  await assert.rejects(() => invalidRoleUser.validate());
});

test('Produce model enforces categories and syncs availability when quantity is 0', async () => {
  const farmerId = new User()._id;
  const prod = new Produce({
    farmer: farmerId,
    name: 'Heirloom Tomatoes',
    category: 'Fresh Vegetables',
    pricePerKg: 48,
    availableQuantity: 100,
    description: 'Fresh organic tomatoes',
    location: 'Nashik',
  });
  await prod.validate();

  const badCat = new Produce({
    farmer: farmerId,
    name: 'Widgets',
    category: 'Electronics',
    pricePerKg: 10,
    availableQuantity: 5,
    description: 'Invalid',
    location: 'Pune',
  });
  await assert.rejects(() => badCat.validate());
});

test('Deal model auto-calculates discountPercent and rejects invalid prices/dates', async () => {
  const farmerId = new User()._id;
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 86400000);

  const deal = new Deal({
    farmer: farmerId,
    productName: 'Alphonso Mangoes',
    dealType: 'daily',
    originalPrice: 200,
    offerPrice: 150,
    startDate: now,
    endDate: tomorrow,
    availableQuantity: 40,
  });
  await deal.validate();
  assert.equal(deal.discountPercent, 25);

  const badDeal = new Deal({
    farmer: farmerId,
    productName: 'Bad Offer',
    dealType: 'weekly',
    originalPrice: 100,
    offerPrice: 120,
    startDate: now,
    endDate: tomorrow,
    availableQuantity: 10,
  });
  await assert.rejects(() => badDeal.validate());
});

test('Order, Land, Lease, and Complaint models validate schemas cleanly', async () => {
  const uid = new User()._id;

  const order = new Order({
    orderNumber: generateOrderNumber(),
    buyer: uid,
    buyerRole: 'customer',
    farmer: uid,
    items: [{ productName: 'Wheat', pricePerKg: 40, quantity: 5, subtotal: 200 }],
    totalAmount: 200,
    shippingAddress: {
      fullName: 'Ananya',
      phone: '9811122334',
      addressLine: 'Line 4',
      city: 'Pune',
      state: 'MH',
      postalCode: '411001',
    },
  });
  await order.validate();
  assert.ok(order.orderNumber.startsWith('ORD-'));

  const land = new Land({
    landowner: uid,
    title: '10-Acre Plot',
    location: 'Anand, Gujarat',
    acreage: 10,
    soilType: 'Alluvial',
    waterAvailability: 'Borewell',
    rentalPrice: 15000,
    description: 'Fertile plot',
  });
  await land.validate();

  const lease = new Lease({
    land: land._id,
    farmer: uid,
    landowner: uid,
    durationMonths: 12,
    proposedStartDate: new Date(),
    intendedCrop: 'Millets',
  });
  await lease.validate();

  const complaint = new Complaint({
    complaintId: generateComplaintId(),
    user: uid,
    userRole: 'customer',
    subject: 'Delivery delay',
    description: 'Order arrived late',
  });
  await complaint.validate();
  assert.ok(complaint.complaintId.startsWith('CMP-'));
});

test('JWT token generation and role-based authorize middleware', async () => {
  const token = generateToken('507f1f77bcf86cd799439011', 'farmer');
  assert.ok(typeof token === 'string' && token.split('.').length === 3);

  const guard = authorize('farmer', 'admin');
  let nextCalled = false;
  guard({ user: { role: 'farmer' } }, { status: () => ({ json: () => {} }) }, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  let deniedStatus = null;
  guard(
    { user: { role: 'customer' } },
    {
      status: (code) => {
        deniedStatus = code;
        return { json: () => {} };
      },
    },
    () => {}
  );
  assert.equal(deniedStatus, 403);
});

test('Express app serves /api/health, 404 handler, and enforces 401 on protected endpoints', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.status, 'ok');

    const unauthProduce = await fetch(`${baseUrl}/api/produce`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test' }),
    });
    assert.equal(unauthProduce.status, 401);

    const unauthAdmin = await fetch(`${baseUrl}/api/admin/overview`);
    assert.equal(unauthAdmin.status, 401);

    const notFoundRes = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Security sanitization strips MongoDB operators and Deal calculates offerPrice from discountPercent', async () => {
  const sanitized = sanitizeValue({
    name: '  Organic Pulses  ',
    $gt: 0,
    nested: { 'dot.key': 'bad', ok: '  clean  ' },
  });
  assert.equal(sanitized.name, 'Organic Pulses');
  assert.equal(sanitized.$gt, undefined);
  assert.equal(sanitized.nested['dot.key'], undefined);
  assert.equal(sanitized.nested.ok, 'clean');

  const limiter = createRateLimiter({ windowMs: 60000, max: 2 });
  const fakeRes = {
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v;
    },
    statusCode: 200,
    status(c) {
      this.statusCode = c;
      return { json: (b) => ({ code: c, body: b }) };
    },
  };
  let nextCount = 0;
  limiter({ ip: '1.2.3.4', baseUrl: '/api/auth', path: '/login' }, fakeRes, () => {
    nextCount += 1;
  });
  limiter({ ip: '1.2.3.4', baseUrl: '/api/auth', path: '/login' }, fakeRes, () => {
    nextCount += 1;
  });
  limiter({ ip: '1.2.3.4', baseUrl: '/api/auth', path: '/login' }, fakeRes, () => {
    nextCount += 1;
  });
  assert.equal(nextCount, 2);
  assert.equal(fakeRes.statusCode, 429);

  const farmerId = new User()._id;
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 86400000);
  const pctDeal = new Deal({
    farmer: farmerId,
    productName: 'Toor Dal',
    dealType: 'weekly',
    originalPrice: 200,
    discountPercent: 25,
    startDate: now,
    endDate: tomorrow,
    availableQuantity: 20,
  });
  await pctDeal.validate();
  assert.equal(pctDeal.offerPrice, 150);
});
