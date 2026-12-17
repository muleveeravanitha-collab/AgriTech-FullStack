const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const path = require('node:path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });
process.env.NODE_ENV = 'test';
process.env.ENABLE_MEMORY_DB_FALLBACK = 'true';
process.env.MONGO_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/agritech_test';

const mongoose = require('mongoose');
const { connectDB, disconnectDB } = require('../config/db');
const { createApp } = require('../server');
const { seedIfEmpty } = require('../utils/seed');

let server;
let baseUrl;

async function req(method, route, { token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${route}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

test.before(async () => {
  await connectDB();
  await mongoose.connection.dropDatabase();
  await seedIfEmpty();
  const app = createApp();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address();
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

test.after(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.connection.dropDatabase().catch(() => {});
  await disconnectDB();
});

test('Public health and live DB stats', async () => {
  const health = await req('GET', '/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.status, 'ok');

  const stats = await req('GET', '/api/stats/public');
  assert.equal(stats.status, 200);
  assert.ok(stats.data.registeredFarmers >= 2);
  assert.ok(stats.data.availableProducts >= 8);
  assert.ok(stats.data.completedOrders >= 2);
  assert.ok(stats.data.availableLands >= 3);
});

test('Auth registration, login, role protection & profile update', async () => {
  // Disallow self-registering as admin
  const adminReg = await req('POST', '/api/auth/register', {
    body: {
      name: 'Fake Admin',
      email: 'fakeadmin@test.com',
      password: 'Password123!',
      role: 'admin',
    },
  });
  assert.equal(adminReg.status, 400);

  // Register new customer
  const reg = await req('POST', '/api/auth/register', {
    body: {
      name: 'Test Buyer',
      email: 'testbuyer@agritech.com',
      password: 'Password123!',
      role: 'customer',
      location: 'Jaipur',
    },
  });
  assert.equal(reg.status, 201);
  assert.ok(reg.data.token);
  assert.equal(reg.data.user.role, 'customer');

  // Customer cannot create produce
  const forbiddenProduce = await req('POST', '/api/produce', {
    token: reg.data.token,
    body: {
      name: 'Forbidden',
      category: 'Fruits',
      pricePerKg: 50,
      availableQuantity: 10,
      description: 'Should fail',
      location: 'Jaipur',
    },
  });
  assert.equal(forbiddenProduce.status, 403);

  // Update profile
  const updated = await req('PUT', '/api/auth/profile', {
    token: reg.data.token,
    body: { phone: '+91 99999 88888' },
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.data.user.phone, '+91 99999 88888');
});

test('Farmer produce CRUD, deals, order placement, stock deduction & status workflow', async () => {
  const farmerLogin = await req('POST', '/api/auth/login', {
    body: { email: 'farmer@agritech.com', password: 'Password123!' },
  });
  assert.equal(farmerLogin.status, 200);
  const farmerToken = farmerLogin.data.token;

  const buyerLogin = await req('POST', '/api/auth/login', {
    body: { email: 'juice@agritech.com', password: 'Password123!' },
  });
  assert.equal(buyerLogin.status, 200);
  const buyerToken = buyerLogin.data.token;

  // Create produce
  const createdProduce = await req('POST', '/api/produce', {
    token: farmerToken,
    body: {
      name: 'Organic Nagpur Oranges',
      category: 'Fruits',
      pricePerKg: 90,
      availableQuantity: 100,
      description: 'Sweet high-juice Nagpur oranges.',
      location: 'Nagpur, Maharashtra',
    },
  });
  assert.equal(createdProduce.status, 201);
  const produceId = createdProduce.data.product._id;

  // Create daily deal
  const start = new Date();
  const end = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const createdDeal = await req('POST', '/api/deals', {
    token: farmerToken,
    body: {
      produceId,
      productName: 'Organic Nagpur Oranges',
      dealType: 'daily',
      originalPrice: 90,
      offerPrice: 72,
      startDate: start.toISOString(),
      endDate: end.toISOString(),
      availableQuantity: 50,
    },
  });
  assert.equal(createdDeal.status, 201);
  assert.equal(createdDeal.data.deal.discountPercent, 20);

  // Buyer places order for 25 kg of produce
  const orderRes = await req('POST', '/api/orders', {
    token: buyerToken,
    body: {
      items: [{ produceId, quantity: 25 }],
      shippingAddress: {
        fullName: 'PurePress Juicery',
        phone: '+91 99887 76655',
        addressLine: '18 Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      paymentMethod: 'UPI / Online',
    },
  });
  assert.equal(orderRes.status, 201);
  const orderId = orderRes.data.orders[0]._id;
  assert.equal(orderRes.data.orders[0].totalAmount, 2250);

  // Verify stock deducted to 75
  const afterOrderProduce = await req('GET', `/api/produce/${produceId}`);
  assert.equal(afterOrderProduce.data.product.availableQuantity, 75);

  // Overselling prevention: requesting > available stock must fail with 400 and not deduct stock
  const oversellRes = await req('POST', '/api/orders', {
    token: buyerToken,
    body: {
      items: [{ produceId, quantity: 500 }],
      shippingAddress: {
        fullName: 'PurePress Juicery',
        phone: '+91 99887 76655',
        addressLine: '18 Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      paymentMethod: 'Cash on Delivery',
    },
  });
  assert.equal(oversellRes.status, 400);

  // Farmer confirms, marks Ready for Delivery, and delivers order
  const confirmRes = await req('PATCH', `/api/orders/${orderId}/status`, {
    token: farmerToken,
    body: { status: 'Confirmed', note: 'Packed cleanly' },
  });
  assert.equal(confirmRes.status, 200);
  assert.equal(confirmRes.data.order.status, 'Confirmed');

  const readyRes = await req('PATCH', `/api/orders/${orderId}/status`, {
    token: farmerToken,
    body: { status: 'Ready for Delivery' },
  });
  assert.equal(readyRes.status, 200);
  assert.equal(readyRes.data.order.status, 'Ready for Delivery');

  const shipRes = await req('PATCH', `/api/orders/${orderId}/status`, {
    token: farmerToken,
    body: { status: 'Delivered' },
  });
  assert.equal(shipRes.status, 200);
  assert.equal(shipRes.data.order.status, 'Delivered');

  // Place a second order and verify Farmer Reject restores stock
  const order2Res = await req('POST', '/api/orders', {
    token: buyerToken,
    body: {
      items: [{ produceId, quantity: 10 }],
      shippingAddress: {
        fullName: 'PurePress Juicery',
        phone: '+91 99887 76655',
        addressLine: '18 Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560038',
      },
      paymentMethod: 'Cash on Delivery',
    },
  });
  assert.equal(order2Res.status, 201);
  assert.equal(order2Res.data.orders[0].paymentStatus, 'Pending (COD)');

  const rejectRes = await req('PATCH', `/api/orders/${order2Res.data.orders[0]._id}/status`, {
    token: farmerToken,
    body: { status: 'Rejected', note: 'Batch reserved' },
  });
  assert.equal(rejectRes.status, 200);
  assert.equal(rejectRes.data.order.status, 'Rejected');

  const restoredProduce = await req('GET', `/api/produce/${produceId}`);
  assert.equal(restoredProduce.data.product.availableQuantity, 75);

  // Cleanup deal and produce
  await req('DELETE', `/api/deals/${createdDeal.data.deal._id}`, { token: farmerToken });
  await req('DELETE', `/api/produce/${produceId}`, { token: farmerToken });
});

test('Landowner land listing, farmer lease request & approval workflow', async () => {
  const landownerLogin = await req('POST', '/api/auth/login', {
    body: { email: 'landowner@agritech.com', password: 'Password123!' },
  });
  const landownerToken = landownerLogin.data.token;

  const farmerLogin = await req('POST', '/api/auth/login', {
    body: { email: 'sunita.farmer@agritech.com', password: 'Password123!' },
  });
  const farmerToken = farmerLogin.data.token;

  const landRes = await req('POST', '/api/lands', {
    token: landownerToken,
    body: {
      title: '8-Acre Sprinkler Irrigated Farm',
      location: 'Vadodara, Gujarat',
      acreage: 8,
      soilType: 'Loamy',
      waterAvailability: 'Borewell + Sprinkler',
      rentalPrice: 15000,
      pricePeriod: 'month',
      description: 'Ready for immediate seasonal cultivation.',
    },
  });
  assert.equal(landRes.status, 201);
  const landId = landRes.data.land._id;

  const leaseRes = await req('POST', '/api/leases', {
    token: farmerToken,
    body: {
      landId,
      durationMonths: 6,
      proposedStartDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      intendedCrop: 'Organic Millets',
      message: 'Looking to cultivate pearl millet.',
    },
  });
  assert.equal(leaseRes.status, 201);
  const leaseId = leaseRes.data.lease._id;

  // Landowner approves lease -> land becomes unavailable
  const approveRes = await req('PATCH', `/api/leases/${leaseId}/status`, {
    token: landownerToken,
    body: { status: 'Approved', landownerNote: 'Approved! Welcome to our farm.' },
  });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.data.lease.status, 'Approved');
  assert.equal(approveRes.data.lease.land.isAvailable, false);

  await req('DELETE', `/api/lands/${landId}`, { token: landownerToken });
});

test('Complaint submission, tracking & admin management', async () => {
  const custLogin = await req('POST', '/api/auth/login', {
    body: { email: 'customer@agritech.com', password: 'Password123!' },
  });
  const custToken = custLogin.data.token;

  const adminLogin = await req('POST', '/api/auth/login', {
    body: { email: 'admin@agritech.com', password: 'Password123!' },
  });
  const adminToken = adminLogin.data.token;

  const cmpRes = await req('POST', '/api/complaints', {
    token: custToken,
    body: {
      subject: 'Late delivery alert test',
      category: 'Order Issue',
      description: 'Testing end-to-end complaint creation and tracking.',
    },
  });
  assert.equal(cmpRes.status, 201);
  const cmpCode = cmpRes.data.complaint.complaintId;
  const cmpMongoId = cmpRes.data.complaint._id;
  assert.ok(cmpCode.startsWith('CMP-'));

  const trackRes = await req('GET', `/api/complaints/track/${cmpCode}`, { token: custToken });
  assert.equal(trackRes.status, 200);
  assert.equal(trackRes.data.complaint.subject, 'Late delivery alert test');

  const resolveRes = await req('PATCH', `/api/complaints/${cmpMongoId}/status`, {
    token: adminToken,
    body: { status: 'Resolved', adminResponse: 'Issue resolved by AgriTech support.' },
  });
  assert.equal(resolveRes.status, 200);
  assert.equal(resolveRes.data.complaint.status, 'Resolved');

  const overview = await req('GET', '/api/admin/overview', { token: adminToken });
  assert.equal(overview.status, 200);
  assert.ok(overview.data.totalUsers >= 8);
  assert.ok(overview.data.totalFarmers >= 2);
  assert.ok(overview.data.totalCustomers >= 1);
  assert.ok(overview.data.totalBusinesses >= 3);
  assert.ok(overview.data.totalLandowners >= 1);
  assert.ok(Array.isArray(overview.data.recentActivities));

  const adminDeals = await req('GET', '/api/admin/deals', { token: adminToken });
  assert.equal(adminDeals.status, 200);
  assert.ok(adminDeals.data.count >= 4);

  const notifRes = await req('GET', '/api/users/notifications', { token: custToken });
  assert.equal(notifRes.status, 200);
  assert.ok(Array.isArray(notifRes.data.notifications));
});
