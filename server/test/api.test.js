const test = require('node:test');
const assert = require('node:assert/strict');

const baseUrl = process.env.API_URL || 'http://127.0.0.1:5000';

test('API status is reachable', async () => {
  const response = await fetch(`${baseUrl}/api/status`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /API is running successfully/i);
});

test('demo accounts can authenticate', async () => {
  const accounts = [
    ['customer1@foodapp.com', 'Food@123', 'Customer'],
    ['customer2@foodapp.com', 'Food@123', 'Customer'],
    ['restaurant@foodapp.com', 'Food@123', 'RestaurantOwner'],
    ['delivery@foodapp.com', 'Food@123', 'DeliveryPartner'],
    ['admin@foodapp.com', 'Admin@123', 'Admin'],
  ];

  for (const [email, password, role] of accounts) {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    assert.equal(response.status, 200, `${email} should login`);
    const data = await response.json();
    assert.equal(data.role, role);
    assert.ok(data.token);
  }
});

test('public restaurant and menu lists are available', async () => {
  const [restaurantsResponse, menuResponse] = await Promise.all([
    fetch(`${baseUrl}/api/restaurants`),
    fetch(`${baseUrl}/api/restaurants/menu/all`),
  ]);
  assert.equal(restaurantsResponse.status, 200);
  assert.equal(menuResponse.status, 200);
  assert.ok(Array.isArray(await restaurantsResponse.json()));
  assert.ok(Array.isArray(await menuResponse.json()));
});

test('invalid login is rejected', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'missing@foodapp.com', password: 'WrongPassword123' }),
  });
  assert.equal(response.status, 401);
});

test('protected order list requires a token', async () => {
  const response = await fetch(`${baseUrl}/api/orders`);
  assert.equal(response.status, 401);
});
