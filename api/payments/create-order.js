import {
  authenticateFirebaseRequest,
  getFirebaseAdminServices,
  getSecurePaymentStatus,
} from '../../server/firebaseAdmin.mjs';
import { createSecurePaymentOrder } from '../../server/paymentOrderService.mjs';
import { RazorpayServiceError } from '../../server/razorpayService.mjs';

function parseBody(body) {
  if (body && typeof body === 'object' && !Array.isArray(body)) return body;
  if (typeof body !== 'string') return {};
  try {
    const parsed = JSON.parse(body);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    throw new RazorpayServiceError('Invalid JSON payload.', 400);
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const body = parseBody(req.body);
    const services = await getFirebaseAdminServices(process.env);
    const user = await authenticateFirebaseRequest(req, services.auth);
    const result = await createSecurePaymentOrder({
      payload: body,
      user,
      db: services.db,
      env: process.env,
    });
    const { mode } = getSecurePaymentStatus(process.env);

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      mode: 'razorpay',
      environment: mode,
      keyId: result.keyId,
      order: result.order,
      order_id: result.order.id,
      amount: result.order.amount,
      currency: result.order.currency,
      ...result.quote,
    });
  } catch (error) {
    const statusCode =
      error instanceof RazorpayServiceError ? error.statusCode : 500;
    return res.status(statusCode).json({
      error: error instanceof Error ? error.message : 'Order creation failed.',
    });
  }
}
