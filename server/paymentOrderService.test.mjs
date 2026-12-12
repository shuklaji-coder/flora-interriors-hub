import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import test from 'node:test';
import {
  createSecureCodOrder,
  createSecurePaymentOrder,
  verifySecurePayment,
} from './paymentOrderService.mjs';

const credentials = {
  RAZORPAY_KEY_ID: 'rzp_test_fixture',
  RAZORPAY_KEY_SECRET: 'fixture_secret',
};

function createMockDb(products) {
  const collections = new Map([
    ['products', new Map(Object.entries(products))],
    ['paymentIntents', new Map()],
    ['orders', new Map()],
  ]);
  const collection = (collectionName) => {
    const records = collections.get(collectionName);
    return {
      doc(id) {
        return {
          id,
          collectionName,
          get: async () => ({
            exists: records.has(id),
            data: () => records.get(id),
          }),
          create: async (data) => {
            if (records.has(id)) throw new Error('Already exists');
            records.set(id, data);
          },
        };
      },
    };
  };
  return {
    collection,
    records: collections,
    async runTransaction(callback) {
      const writes = [];
      const transaction = {
        get: (ref) => collections.get(ref.collectionName).get(ref.id)
          ? Promise.resolve({
              exists: true,
              data: () => collections.get(ref.collectionName).get(ref.id),
            })
          : Promise.resolve({ exists: false }),
        create: (ref, data) => writes.push(() => {
          const records = collections.get(ref.collectionName);
          if (records.has(ref.id)) throw new Error('Already exists');
          records.set(ref.id, data);
        }),
        update: (ref, data) => writes.push(() => {
          const records = collections.get(ref.collectionName);
          records.set(ref.id, { ...records.get(ref.id), ...data });
        }),
      };
      const result = await callback(transaction);
      writes.forEach((write) => write());
      return result;
    },
  };
}

const product = {
  name: 'Authoritative Marble',
  pricePlaceholderValue: 1200,
  stock: 5,
};

const orderPayload = {
  items: [{ productId: 'marble', quantity: 1 }],
  couponCode: 'FLORA10',
  customerEmail: 'buyer@example.com',
  customerName: 'Buyer Name',
  customerPhone: '9876543210',
  deliveryAddress: '123 Complete Street',
  deliveryCity: 'Jaipur',
  deliveryPincode: '302001',
  expectedSubtotalValue: 1200,
  expectedDiscountValue: 120,
  expectedTotalValue: 1080,
  amountSubunits: 100,
};

test('creates a Razorpay order using trusted catalog prices, not client amounts', async () => {
  const db = createMockDb({ marble: product });
  let razorpayRequest;
  const result = await createSecurePaymentOrder({
    payload: orderPayload,
    user: { uid: 'user-1' },
    db,
    env: credentials,
    fetchImpl: async (url, options) => {
      assert.equal(url, 'https://api.razorpay.com/v1/orders');
      razorpayRequest = JSON.parse(options.body);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'order_secure_1',
          amount: 108000,
          currency: 'INR',
        }),
      };
    },
  });

  assert.equal(razorpayRequest.amount, 108000);
  assert.equal(result.quote.subtotalValue, 1200);
  assert.equal(result.quote.discountValue, 120);
  assert.equal(result.quote.totalValue, 1080);
  const intent = db.records.get('paymentIntents').get('order_secure_1');
  assert.equal(intent.userId, 'user-1');
  assert.equal(intent.amountSubunits, 108000);
  assert.equal(intent.items[0].product.pricePlaceholderValue, 1200);
});

test('creates COD orders with server-priced catalog snapshots', async () => {
  const db = createMockDb({ marble: product });
  const order = await createSecureCodOrder({
    payload: orderPayload,
    user: { uid: 'user-cod' },
    db,
  });

  assert.equal(order.paymentProvider, 'cod');
  assert.equal(order.status, 'Confirmed');
  assert.equal(order.userId, 'user-cod');
  assert.equal(order.subtotalValue, 1200);
  assert.equal(order.discountValue, 120);
  assert.equal(order.totalValue, 1080);
  assert.equal(
    db.records.get('orders').get(order.id).items[0].product.name,
    'Authoritative Marble'
  );
});

test('rejects stale checkout totals before writing an order', async () => {
  const db = createMockDb({ marble: product });

  await assert.rejects(
    createSecureCodOrder({
      payload: { ...orderPayload, expectedTotalValue: 1 },
      user: { uid: 'user-cod' },
      db,
    }),
    /prices or discount changed/i
  );
  assert.equal(db.records.get('orders').size, 0);
});

test('persists an order only after Razorpay reports the matching payment captured', async () => {
  const db = createMockDb({ marble: product });
  const user = { uid: 'user-1' };
  await createSecurePaymentOrder({
    payload: orderPayload,
    user,
    db,
    env: credentials,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'order_secure_1',
        amount: 108000,
        currency: 'INR',
      }),
    }),
  });

  const paymentId = 'pay_secure_1';
  const signature = createHmac('sha256', credentials.RAZORPAY_KEY_SECRET)
    .update(`order_secure_1|${paymentId}`)
    .digest('hex');
  const result = await verifySecurePayment({
    payload: {
      razorpay_order_id: 'order_secure_1',
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    },
    user,
    db,
    env: credentials,
    fetchImpl: async (url) => {
      assert.match(url, /\/v1\/payments\/pay_secure_1$/);
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: paymentId,
          order_id: 'order_secure_1',
          amount: 108000,
          currency: 'INR',
          status: 'captured',
          captured: true,
        }),
      };
    },
  });
  const replay = await verifySecurePayment({
    payload: {
      razorpay_order_id: 'order_secure_1',
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    },
    user,
    db,
    env: credentials,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: paymentId,
        order_id: 'order_secure_1',
        amount: 108000,
        currency: 'INR',
        status: 'captured',
        captured: true,
      }),
    }),
  });

  assert.equal(result.verified, true);
  assert.equal(replay.order.id, result.order.id);
  assert.equal(result.order.status, 'Payment Verified');
  assert.equal(result.order.totalValue, 1080);
  assert.equal(result.order.userId, user.uid);
  assert.equal(db.records.get('orders').size, 1);
});

test('rejects a valid signature when the gateway payment amount does not match', async () => {
  const db = createMockDb({ marble: product });
  await createSecurePaymentOrder({
    payload: orderPayload,
    user: { uid: 'user-1' },
    db,
    env: credentials,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'order_secure_1',
        amount: 108000,
        currency: 'INR',
      }),
    }),
  });
  const paymentId = 'pay_secure_1';
  const signature = createHmac('sha256', credentials.RAZORPAY_KEY_SECRET)
    .update(`order_secure_1|${paymentId}`)
    .digest('hex');

  await assert.rejects(
    verifySecurePayment({
      payload: {
        razorpay_order_id: 'order_secure_1',
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      },
      user: { uid: 'user-1' },
      db,
      env: credentials,
      fetchImpl: async () => ({
        ok: true,
        status: 200,
        json: async () => ({
          id: paymentId,
          order_id: 'order_secure_1',
          amount: 100,
          currency: 'INR',
          status: 'captured',
          captured: true,
        }),
      }),
    }),
    /expected amount and order/i
  );
  assert.equal(db.records.get('orders').size, 0);
});

test('does not allow another Firebase user to verify an order', async () => {
  const db = createMockDb({ marble: product });
  await createSecurePaymentOrder({
    payload: orderPayload,
    user: { uid: 'user-1' },
    db,
    env: credentials,
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({
        id: 'order_secure_1',
        amount: 108000,
        currency: 'INR',
      }),
    }),
  });
  const paymentId = 'pay_secure_1';
  const signature = createHmac('sha256', credentials.RAZORPAY_KEY_SECRET)
    .update(`order_secure_1|${paymentId}`)
    .digest('hex');

  await assert.rejects(
    verifySecurePayment({
      payload: {
        razorpay_order_id: 'order_secure_1',
        razorpay_payment_id: paymentId,
        razorpay_signature: signature,
      },
      user: { uid: 'user-2' },
      db,
      env: credentials,
      fetchImpl: async () => {
        throw new Error('Payment lookup should not run.');
      },
    }),
    /another account/i
  );
});

test('allows COD order for un-seeded base catalog product using server base price', async () => {
  const db = createMockDb({});
  const order = await createSecureCodOrder({
    payload: {
      ...orderPayload,
      items: [{ productId: 'prod-living-coffee-table', quantity: 1 }],
      couponCode: '',
      expectedSubtotalValue: 104000,
      expectedDiscountValue: 0,
      expectedTotalValue: 104000,
    },
    user: { uid: 'user-base' },
    db,
  });

  assert.equal(order.status, 'Confirmed');
  assert.equal(order.totalValue, 104000);
  assert.equal(order.items[0].product.sku, 'FH-PLH-203');
});

test('rejects soft-deleted or unknown products with 409', async () => {
  const db = createMockDb({
    'prod-living-coffee-table': {
      name: 'Deleted Coffee Table',
      pricePlaceholderValue: 104000,
      deleted: true,
    },
  });

  await assert.rejects(
    createSecureCodOrder({
      payload: {
        ...orderPayload,
        items: [{ productId: 'prod-living-coffee-table', quantity: 1 }],
        couponCode: '',
        expectedSubtotalValue: 104000,
        expectedDiscountValue: 0,
        expectedTotalValue: 104000,
      },
      user: { uid: 'user-del' },
      db,
    }),
    /no longer available/i
  );

  await assert.rejects(
    createSecureCodOrder({
      payload: {
        ...orderPayload,
        items: [{ productId: 'nonexistent-sku', quantity: 1 }],
        couponCode: '',
        expectedSubtotalValue: 1000,
        expectedDiscountValue: 0,
        expectedTotalValue: 1000,
      },
      user: { uid: 'user-unknown' },
      db,
    }),
    /no longer available/i
  );
});
