import { randomUUID } from 'node:crypto';
import { getBaseCatalogProduct } from './baseCatalog.mjs';
import {
  createRazorpayOrder,
  RazorpayServiceError,
  verifyRazorpayPayment,
} from './razorpayService.mjs';

const COUPON_DISCOUNTS = new Map([
  ['FLORA10', 10],
  ['SHOWROOM15', 15],
]);
const MAX_CART_LINES = 30;
const MAX_QUANTITY = 25;

function cleanString(value, label, minLength, maxLength) {
  if (typeof value !== 'string') {
    throw new RazorpayServiceError(`${label} is required.`, 400);
  }
  const cleaned = value.trim();
  if (cleaned.length < minLength || cleaned.length > maxLength) {
    throw new RazorpayServiceError(`${label} is invalid.`, 400);
  }
  return cleaned;
}

function cleanFirestoreValue(value) {
  if (Array.isArray(value)) {
    return value.map(cleanFirestoreValue);
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, entry]) => entry !== undefined)
        .map(([key, entry]) => [key, cleanFirestoreValue(entry)])
    );
  }
  return value;
}

async function buildTrustedOrder(payload, user, db) {
  if (!Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > MAX_CART_LINES) {
    throw new RazorpayServiceError('Cart contents are invalid.', 400);
  }

  const seenProductIds = new Set();
  const items = [];
  let subtotalPaise = 0;

  for (const entry of payload.items) {
    const productId = cleanString(entry?.productId, 'Product', 1, 120);
    if (!/^[A-Za-z0-9._-]+$/.test(productId)) {
      throw new RazorpayServiceError('Product identifier is invalid.', 400);
    }
    const quantity = Number(entry?.quantity);
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY ||
      seenProductIds.has(productId)
    ) {
      throw new RazorpayServiceError('Cart quantities are invalid.', 400);
    }
    seenProductIds.add(productId);

    const productSnapshot = await db.collection('products').doc(productId).get();
    let productData;
    if (productSnapshot.exists) {
      productData = productSnapshot.data();
      if (productData?.deleted) {
        throw new RazorpayServiceError('A cart item is no longer available.', 409);
      }
    } else {
      productData = getBaseCatalogProduct(productId);
      if (!productData) {
        throw new RazorpayServiceError('A cart item is no longer available.', 409);
      }
    }
    const price = Number(productData.pricePlaceholderValue);
    if (!Number.isFinite(price) || price <= 0) {
      throw new RazorpayServiceError(
        'A cart item does not have a payable price. Request a quote instead.',
        409
      );
    }

    const unitPricePaise = Math.round(price * 100);
    subtotalPaise += unitPricePaise * quantity;
    if (!Number.isSafeInteger(subtotalPaise)) {
      throw new RazorpayServiceError('Cart total is invalid.', 400);
    }
    const productDetails = { ...productData };
    delete productDetails.updatedAt;
    items.push({
      quantity,
      product: cleanFirestoreValue({ ...productDetails, id: productId }),
    });
  }

  const couponCode = typeof payload.couponCode === 'string'
    ? payload.couponCode.trim().toUpperCase()
    : '';
  const discountPercent = couponCode ? COUPON_DISCOUNTS.get(couponCode) : 0;
  if (couponCode && discountPercent === undefined) {
    throw new RazorpayServiceError('This coupon is not valid for online payment.', 400);
  }

  const discountPaise =
    Math.round(((subtotalPaise / 100) * (discountPercent || 0)) / 100) * 100;
  const totalPaise = subtotalPaise - discountPaise;
  if (totalPaise < 100) {
    throw new RazorpayServiceError('The payable total must be at least ₹1.', 400);
  }
  if (
    payload.expectedSubtotalValue !== subtotalPaise / 100 ||
    payload.expectedDiscountValue !== discountPaise / 100 ||
    payload.expectedTotalValue !== totalPaise / 100
  ) {
    throw new RazorpayServiceError(
      'Cart prices or discount changed. Please review your cart and try again.',
      409
    );
  }

  const customerName = cleanString(payload.customerName, 'Customer name', 2, 120);
  const customerEmail = cleanString(payload.customerEmail, 'Email address', 3, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    throw new RazorpayServiceError('Enter a valid email address.', 400);
  }
  const customerPhone = cleanString(payload.customerPhone, 'Phone number', 10, 20);
  if (customerPhone.replace(/\D/g, '').length < 10) {
    throw new RazorpayServiceError('Enter a valid phone number.', 400);
  }
  const deliveryAddress = cleanString(payload.deliveryAddress, 'Delivery address', 8, 500);
  const deliveryCity = cleanString(payload.deliveryCity, 'City', 2, 100);
  const deliveryPincode = cleanString(payload.deliveryPincode, 'Pincode', 6, 6);
  if (!/^\d{6}$/.test(deliveryPincode)) {
    throw new RazorpayServiceError('Enter a valid 6-digit pincode.', 400);
  }

  return {
    userId: user.uid,
    customerEmail,
    customerName,
    customerPhone,
    deliveryAddress,
    deliveryCity,
    deliveryPincode,
    items,
    couponCode: couponCode || undefined,
    subtotalValue: subtotalPaise / 100,
    discountValue: discountPaise / 100,
    totalValue: totalPaise / 100,
    amountSubunits: totalPaise,
    currency: 'INR',
  };
}

export async function createSecurePaymentOrder({
  payload,
  user,
  db,
  env = process.env,
  fetchImpl = globalThis.fetch,
}) {
  const trustedOrder = await buildTrustedOrder(payload, user, db);
  const orderDocumentId = `FH-ORD-${randomUUID()}`;
  const gateway = await createRazorpayOrder(
    {
      amountSubunits: trustedOrder.amountSubunits,
      currency: trustedOrder.currency,
      receipt: `FH-${randomUUID().replace(/-/g, '')}`,
      notes: { userId: user.uid },
    },
    env,
    fetchImpl
  );

  await db.collection('paymentIntents').doc(gateway.order.id).create({
    ...trustedOrder,
    orderDocumentId,
    gatewayOrderId: gateway.order.id,
    status: 'created',
    createdAtMs: Date.now(),
  });

  return {
    ...gateway,
    quote: {
      subtotalValue: trustedOrder.subtotalValue,
      discountValue: trustedOrder.discountValue,
      totalValue: trustedOrder.totalValue,
      couponCode: trustedOrder.couponCode,
    },
  };
}

export async function createSecureCodOrder({ payload, user, db }) {
  const trustedOrder = await buildTrustedOrder(payload, user, db);
  const now = Date.now();
  const { amountSubunits, currency, ...orderDetails } = trustedOrder;
  const order = cleanFirestoreValue({
    ...orderDetails,
    id: `FH-ORD-${randomUUID()}`,
    paymentProvider: 'cod',
    status: 'Confirmed',
    createdAt: new Date(now).toISOString(),
    createdAtMs: now,
  });
  await db.collection('orders').doc(order.id).create(order);
  return order;
}

async function fetchRazorpayPayment(paymentId, env, fetchImpl) {
  const keyId = env.RAZORPAY_KEY_ID?.trim() || env.VITE_RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = env.RAZORPAY_KEY_SECRET?.trim() || '';
  let response;
  try {
    response = await fetchImpl(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
        },
      }
    );
  } catch {
    throw new RazorpayServiceError('Could not confirm payment with Razorpay.', 502);
  }

  let payment;
  try {
    payment = await response.json();
  } catch {
    payment = {};
  }
  if (!response.ok) {
    throw new RazorpayServiceError(
      payment?.error?.description || 'Could not confirm payment with Razorpay.',
      response.status === 401 ? 401 : 502
    );
  }
  return payment;
}

export async function verifySecurePayment({
  payload,
  user,
  db,
  env = process.env,
  fetchImpl = globalThis.fetch,
}) {
  const signatureResult = verifyRazorpayPayment(payload, env);
  if (!signatureResult.verified) {
    throw new RazorpayServiceError('Invalid Razorpay signature.', 400);
  }

  const { orderId, paymentId } = signatureResult;
  const intentRef = db.collection('paymentIntents').doc(orderId);
  const intentSnapshot = await intentRef.get();
  if (!intentSnapshot.exists) {
    throw new RazorpayServiceError('Payment order was not created by this store.', 400);
  }
  const intent = intentSnapshot.data();
  if (intent.userId !== user.uid) {
    throw new RazorpayServiceError('This payment belongs to another account.', 403);
  }

  const payment = await fetchRazorpayPayment(paymentId, env, fetchImpl);
  if (
    payment.order_id !== orderId ||
    payment.amount !== intent.amountSubunits ||
    payment.currency !== intent.currency ||
    payment.status !== 'captured' ||
    payment.captured !== true
  ) {
    throw new RazorpayServiceError(
      'Payment is not captured for the expected amount and order.',
      400
    );
  }

  const orderRef = db.collection('orders').doc(intent.orderDocumentId);
  let order;
  await db.runTransaction(async (transaction) => {
    const currentIntentSnapshot = await transaction.get(intentRef);
    if (!currentIntentSnapshot.exists) {
      throw new RazorpayServiceError('Payment order was not found.', 404);
    }
    const currentIntent = currentIntentSnapshot.data();

    if (currentIntent.status === 'paid') {
      if (currentIntent.paymentId !== paymentId) {
        throw new RazorpayServiceError('Payment order has already been used.', 409);
      }
      const existingOrderSnapshot = await transaction.get(orderRef);
      if (!existingOrderSnapshot.exists) {
        throw new RazorpayServiceError('Verified order record is missing.', 500);
      }
      order = existingOrderSnapshot.data();
      return;
    }
    if (currentIntent.status !== 'created') {
      throw new RazorpayServiceError('Payment order is no longer payable.', 409);
    }

    const now = Date.now();
    order = cleanFirestoreValue({
      id: currentIntent.orderDocumentId,
      userId: currentIntent.userId,
      customerEmail: currentIntent.customerEmail,
      customerName: currentIntent.customerName,
      customerPhone: currentIntent.customerPhone,
      deliveryAddress: currentIntent.deliveryAddress,
      deliveryCity: currentIntent.deliveryCity,
      deliveryPincode: currentIntent.deliveryPincode,
      items: currentIntent.items,
      couponCode: currentIntent.couponCode,
      subtotalValue: currentIntent.subtotalValue,
      discountValue: currentIntent.discountValue,
      totalValue: currentIntent.totalValue,
      paymentProvider: 'razorpay',
      paymentId,
      gatewayOrderId: orderId,
      status: 'Payment Verified',
      createdAt: new Date(now).toISOString(),
      createdAtMs: now,
    });

    transaction.create(orderRef, order);
    transaction.update(intentRef, {
      status: 'paid',
      paymentId,
      verifiedAtMs: now,
    });
  });

  return { verified: true, paymentId, orderId, order };
}

