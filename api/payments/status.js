import { getSecurePaymentStatus } from '../../server/paymentStatus.mjs';

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json(getSecurePaymentStatus(process.env));
  } catch (error) {
    return res.status(500).json({
      configured: false,
      mode: 'unconfigured',
      error: error instanceof Error ? error.message : 'Status check failed.',
    });
  }
}
