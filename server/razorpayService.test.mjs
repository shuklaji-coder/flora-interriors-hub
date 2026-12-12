import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import {
  createRazorpayOrder,
  getRazorpayStatus,
  RazorpayServiceError,
  verifyRazorpayPayment,
} from './razorpayService.mjs';

const credentials = {
  RAZORPAY_KEY_ID: 'rzp_test_example',
  RAZORPAY_KEY_SECRET: 'test-secret',
};

test('rejects orders below Razorpay minimum without an API call', async () => {
  let fetchCalls = 0;

  await assert.rejects(
    createRazorpayOrder(
      { amountSubunits: 99 },
      credentials,
      async () => {
        fetchCalls += 1;
      }
    ),
    (error) => error instanceof RazorpayServiceError && error.statusCode === 400
  );
  assert.equal(fetchCalls, 0);
});

test('creates an order using server credentials and returns only the public key id', async () => {
  let requestOptions;
  const result = await createRazorpayOrder(
    { amountSubunits: 100, currency: 'inr', receipt: 'FH-test' },
    credentials,
    async (url, options) => {
      assert.equal(url, 'https://api.razorpay.com/v1/orders');
      requestOptions = options;
      return {
        ok: true,
        status: 200,
        json: async () => ({ id: 'order_test_1', amount: 100, currency: 'INR' }),
      };
    }
  );

  assert.equal(
    requestOptions.headers.Authorization,
    `Basic ${Buffer.from('rzp_test_example:test-secret').toString('base64')}`
  );
  assert.deepEqual(result, {
    keyId: 'rzp_test_example',
    order: { id: 'order_test_1', amount: 100, currency: 'INR' },
  });
  assert.equal(JSON.stringify(result).includes('test-secret'), false);
});

test('rejects a gateway order whose amount differs from the requested amount', async () => {
  await assert.rejects(
    createRazorpayOrder(
      { amountSubunits: 500, currency: 'INR' },
      credentials,
      async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          id: 'order_test_mismatch',
          amount: 100,
          currency: 'INR',
        }),
      })
    ),
    (error) => error instanceof RazorpayServiceError && error.statusCode === 500
  );
});

test('maps Razorpay authentication failures to 401', async () => {
  await assert.rejects(
    createRazorpayOrder(
      { amountSubunits: 100 },
      credentials,
      async () => ({
        ok: false,
        status: 401,
        json: async () => ({ error: { description: 'Authentication failed' } }),
      })
    ),
    (error) => error instanceof RazorpayServiceError && error.statusCode === 401
  );
});

test('verifies valid signatures and rejects tampered signatures', () => {
  const orderId = 'order_test_1';
  const paymentId = 'pay_test_1';
  const signature = createHmac('sha256', credentials.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  const payload = {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  };

  assert.deepEqual(verifyRazorpayPayment(payload, credentials), {
    verified: true,
    orderId,
    paymentId,
  });
  assert.equal(
    verifyRazorpayPayment(
      { ...payload, razorpay_signature: '0'.repeat(64) },
      credentials
    ).verified,
    false
  );
});

test('reports whether the configured credentials are test or live', () => {
  assert.deepEqual(getRazorpayStatus(credentials), {
    configured: true,
    mode: 'test',
  });
  assert.deepEqual(getRazorpayStatus({}), {
    configured: false,
    mode: 'unconfigured',
  });
});
