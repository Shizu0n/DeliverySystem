const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');

process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_AUTH_MAX = '10';
process.env.RATE_LIMIT_API_MAX = '100';

const app = require('../server');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(() => new Promise(resolve => server.close(resolve)));

const postLogin = () => fetch(`${baseUrl}/api/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: '{}'
});

test('login is limited to 10 requests per window and the 11th gets 429', async () => {
  for (let i = 0; i < 10; i++) {
    const res = await postLogin();
    assert.notEqual(res.status, 429, `request ${i + 1} should not be limited`);
    await res.arrayBuffer();
  }
  const limited = await postLogin();
  assert.equal(limited.status, 429);
  const body = await limited.json();
  assert.equal(body.code, 'RATE_LIMIT_EXCEEDED');
  assert.ok(limited.headers.get('ratelimit-policy'), 'standard RateLimit-Policy header is sent');
});

test('health check is under the general API limit, not the auth one', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  assert.ok(res.headers.get('ratelimit'), 'general limiter adds the RateLimit header');
});

test('helmet security headers are present', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.ok(res.headers.get('content-security-policy'));
  assert.equal(res.headers.get('x-powered-by'), null);
});
