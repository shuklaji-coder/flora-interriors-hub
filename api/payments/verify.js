import {
  RazorpayServiceError,
  verifyRazorpayPayment,
} from '../../server/razorpayService.mjs';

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

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const result = verifyRazorpayPayment(parseBody(req.body), process.env);
    if (!result.verified) {
      return res.status(400).json({
        verified: false,
        error: 'Invalid Razorpay signature.',
      });
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      verified: true,
      mode: 'razorpay',
      paymentId: result.paymentId,
      orderId: result.orderId,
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
