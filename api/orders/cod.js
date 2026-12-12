import {
  authenticateFirebaseRequest,
  getFirebaseAdminServices,
} from '../../server/firebaseAdmin.mjs';
import { createSecureCodOrder } from '../../server/paymentOrderService.mjs';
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
    const services = getFirebaseAdminServices(process.env);
    const user = await authenticateFirebaseRequest(req, services.auth);
    const order = await createSecureCodOrder({
      payload: parseBody(req.body),
      user,
      db: services.db,
    });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ order });
  } catch (error) {
    const statusCode =
      error instanceof RazorpayServiceError ? error.statusCode : 500;
    return res.status(statusCode).json({
      error: error instanceof Error ? error.message : 'Order creation failed.',
    });
  }
}
