import assert from 'node:assert/strict';
import test, { afterEach } from 'node:test';
import { generateKeyPairSync } from 'node:crypto';
import codOrderHandler from '../orders/cod.js';
import createOrderHandler from './create-order.js';
import statusHandler from './status.js';
import verifyHandler from './verify.js';

const originalKeyId = process.env.RAZORPAY_KEY_ID;
const originalKeySecret = process.env.RAZORPAY_KEY_SECRET;
const originalFirebaseServiceAccount = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const { privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

function setTestCredentials() {
  process.env.RAZORPAY_KEY_ID = 'rzp_test_fixture';
  process.env.RAZORPAY_KEY_SECRET = 'fixture_secret';
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON = JSON.stringify({
    project_id: 'flora-test',
    client_email: 'firebase-test@example.com',
    private_key: privateKey,
  });
}

function restoreCredentials() {
  if (originalKeyId === undefined) delete process.env.RAZORPAY_KEY_ID;
  else process.env.RAZORPAY_KEY_ID = originalKeyId;
  if (originalKeySecret === undefined) delete process.env.RAZORPAY_KEY_SECRET;
  else process.env.RAZORPAY_KEY_SECRET = originalKeySecret;
  if (originalFirebaseServiceAccount === undefined) {
    delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  } else {
    process.env.FIREBASE_SERVICE_ACCOUNT_JSON = originalFirebaseServiceAccount;
  }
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

test('Vercel status route requires both payment and Firebase server credentials', () => {
  setTestCredentials();
  const res = makeResponse();

  statusHandler({ method: 'GET' }, res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { configured: true, mode: 'test' });
  assert.equal(JSON.stringify(res.body).includes('fixture_secret'), false);
  delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  const missingFirebaseRes = makeResponse();
  statusHandler({ method: 'GET' }, missingFirebaseRes);
  assert.deepEqual(missingFirebaseRes.body, {
    configured: false,
    mode: 'unconfigured',
  });
});

test('Vercel create-order route rejects unauthenticated requests', async () => {
  setTestCredentials();
  const res = makeResponse();

  await createOrderHandler({ method: 'POST', body: { items: [] }, headers: {} }, res);

  assert.equal(res.statusCode, 401);
  assert.match(res.body.error, /sign in/i);
});

test('Vercel verify route rejects unauthenticated requests', async () => {
  setTestCredentials();
  const res = makeResponse();

  await verifyHandler({ method: 'POST', body: {}, headers: {} }, res);

  assert.equal(res.statusCode, 401);
  assert.equal(res.body.verified, false);
});

test('Vercel COD route rejects unauthenticated requests', async () => {
  setTestCredentials();
  const res = makeResponse();

  await codOrderHandler({ method: 'POST', body: {}, headers: {} }, res);

  assert.equal(res.statusCode, 401);
  assert.match(res.body.error, /sign in/i);
});
