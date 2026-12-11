import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import createOrderHandler from './create-order.js';
import statusHandler from './status.js';
import verifyHandler from './verify.js';

const originalKeyId = process.env.RAZORPAY_KEY_ID;
const originalKeySecret = process.env.RAZORPAY_KEY_SECRET;

function setTestCredentials() {
  process.env.RAZORPAY_KEY_ID = 'rzp_test_fixture';
  process.env.RAZORPAY_KEY_SECRET = 'fixture_secret';
}

function restoreCredentials() {
  if (originalKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
  else process.env.RAZORPAY_KEY_ID = originalKeyId;
  if (originalKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
  else process.env.RAZORPAY_KEY_SECRET = originalKeySecret;
}

afterEach(restoreCredentials);

function makeResponse() {
  return {
    headers: {},
    statusCode: 200,
    setHeader(name, value) {
      this.headers[name] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('Vercel status route reports test credentials without exposing secrets', () => {
  setTestCredentials();
  const res = makeResponse();

  statusHandler({ method: 'GET' }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { configured: true, mode: 'test' });
  assert.equal(JSON.stringify(res.body).includes('fixture_secret'), false);
});

test('Vercel create-order route rejects amounts below 100 paise', async () => {
  setTestCredentials();
  const res = makeResponse();

  await createOrderHandler({ method: 'POST', body: { amountSubunits: 99 } }, res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.error, /at least 100 paise/i);
});

test('Vercel verify route rejects missing signature fields', () => {
  setTestCredentials();
  const res = makeResponse();

  verifyHandler({ method: 'POST', body: {} }, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.verified, false);
});
