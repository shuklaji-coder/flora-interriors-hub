import { createHmac, timingSafeEqual } from 'node:crypto';

export class RazorpayServiceError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.name = 'RazorpayServiceError';
    this.statusCode = statusCode;
  }
}

function getCredentials(env) {
  return {
    keyId: env.RAZORPAY_KEY_ID?.trim() || env.VITE_RAZORPAY_KEY_ID?.trim() || '',
    keySecret: env.RAZORPAY_KEY_SECRET?.trim() || '',
  };
}

export function getRazorpayStatus(env = process.env) {
  const { keyId, keySecret } = getCredentials(env);
  const configured = Boolean(keyId && keySecret);
  const mode = !configured
    ? 'unconfigured'
    : keyId.startsWith('rzp_test_')
      ? 'test'
      : 'live';

  return { configured, mode };
}

export async function createRazorpayOrder(
  payload,
  env = process.env,
  fetchImpl = globalThis.fetch
) {
  const amount = Number(payload.amountSubunits);
  if (!Number.isSafeInteger(amount) || amount < 100) {
    throw new RazorpayServiceError('Amount must be at least 100 paise.', 400);
  }

  const currency = String(payload.currency || 'INR').trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(currency)) {
    throw new RazorpayServiceError('A valid three-letter currency is required.', 400);
  }

  const receipt = String(payload.receipt || `FH-${Date.now()}`).trim();
  if (!receipt || receipt.length > 40 || !/^[A-Za-z0-9._-]+$/.test(receipt)) {
    throw new RazorpayServiceError('Receipt must be 1-40 safe characters.', 400);
  }

  const { keyId, keySecret } = getCredentials(env);
  if (!keyId || !keySecret) {
    throw new RazorpayServiceError('Razorpay server credentials are not configured.', 503);
  }

  if (typeof fetchImpl !== 'function') {
    throw new RazorpayServiceError('Fetch is unavailable in this server runtime.', 500);
  }

  let response;
  try {
    response = await fetchImpl('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount,
        currency,
        receipt,
        notes:
          payload.notes && typeof payload.notes === 'object' && !Array.isArray(payload.notes)
            ? payload.notes
            : {},
      }),
    });
  } catch {
    throw new RazorpayServiceError('Could not reach Razorpay.', 500);
  }

  let data;
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    const statusCode = response.status === 401 ? 401 : 500;
    throw new RazorpayServiceError(
      data?.error?.description || 'Razorpay could not create the order.',
      statusCode
    );
  }

  if (
    !data.id ||
    !Number.isSafeInteger(data.amount) ||
    data.amount !== amount ||
    data.currency !== currency
  ) {
    throw new RazorpayServiceError('Razorpay returned an invalid order response.', 500);
  }

  return {
    keyId,
    order: {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
    },
  };
}

export function verifyRazorpayPayment(payload, env = process.env) {
  const orderId = String(payload.razorpay_order_id || '');
  const paymentId = String(payload.razorpay_payment_id || '');
  const signature = String(payload.razorpay_signature || '');

  if (!orderId || !paymentId || !signature) {
    throw new RazorpayServiceError('Missing Razorpay signature fields.', 400);
  }

  const { keySecret } = getCredentials(env);
  if (!keySecret) {
    throw new RazorpayServiceError('Razorpay server credentials are not configured.', 503);
  }

  const expected = createHmac('sha256', keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest();
  const supplied = /^[a-f\d]{64}$/i.test(signature)
    ? Buffer.from(signature, 'hex')
    : Buffer.alloc(0);
  const verified =
    supplied.length === expected.length && timingSafeEqual(expected, supplied);

  return { verified, orderId, paymentId };
}
