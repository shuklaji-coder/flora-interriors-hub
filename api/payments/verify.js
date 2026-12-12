import {
  authenticateFirebaseRequest,
  getFirebaseAdminServices,
} from '../../server/firebaseAdmin.mjs';
import { verifySecurePayment } from '../../server/paymentOrderService.mjs';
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
    const services = await getFirebaseAdminServices(process.env);
    const user = await authenticateFirebaseRequest(req, services.auth);
    const result = await verifySecurePayment({
      payload: parseBody(req.body),
      user,
      db: services.db,
      env: process.env,
    });

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      verified: true,
      mode: 'razorpay',
      paymentId: result.paymentId,
      orderId: result.orderId,
      order: result.order,
    });
  } catch (error) {
    const statusCode =
      error instanceof RazorpayServiceError ? error.statusCode : 500;
    return res.status(statusCode).json({
      verified: false,
      error: error instanceof Error ? error.message : 'Payment verification failed.',
    });
  }
}
