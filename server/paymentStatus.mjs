import { createPrivateKey } from 'node:crypto';
import { getRazorpayStatus, RazorpayServiceError } from './razorpayService.mjs';

export function parseServiceAccount(env) {
  const raw = env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (!raw) return null;

  let credentials;
  try {
    credentials = JSON.parse(raw);
  } catch {
    throw new RazorpayServiceError(
      'Firebase Admin service account configuration is invalid.',
      503
    );
  }

  if (
    typeof credentials.project_id !== 'string' ||
    typeof credentials.client_email !== 'string' ||
    typeof credentials.private_key !== 'string'
  ) {
    throw new RazorpayServiceError(
      'Firebase Admin service account configuration is incomplete.',
      503
    );
  }
  const privateKey = credentials.private_key.replace(/\\n/g, '\n');
  try {
    createPrivateKey({ key: privateKey, format: 'pem' });
  } catch {
    throw new RazorpayServiceError(
      'Firebase Admin service account private key is invalid.',
      503
    );
  }

  const expectedProjectId =
    env.FIREBASE_PROJECT_ID?.trim() || env.VITE_FIREBASE_PROJECT_ID?.trim();
  if (expectedProjectId && credentials.project_id !== expectedProjectId) {
    throw new RazorpayServiceError(
      'Firebase Admin service account belongs to a different project.',
      503
    );
  }

  return {
    projectId: credentials.project_id,
    clientEmail: credentials.client_email,
    privateKey,
  };
}

export function isFirebaseAdminConfigured(env = process.env) {
  try {
    return Boolean(parseServiceAccount(env));
  } catch {
    return false;
  }
}

export function getSecurePaymentStatus(env = process.env) {
  const paymentStatus = getRazorpayStatus(env);
  const configured = paymentStatus.configured && isFirebaseAdminConfigured(env);
  return {
    configured,
    mode: configured ? paymentStatus.mode : 'unconfigured',
  };
}
