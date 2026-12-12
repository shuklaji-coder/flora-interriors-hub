import { createPrivateKey } from 'node:crypto';
import { getRazorpayStatus, RazorpayServiceError } from './razorpayService.mjs';

const APP_NAME = 'flora-shop-backend';

function parseServiceAccount(env) {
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

export async function getFirebaseAdminServices(env = process.env) {
  const serviceAccount = parseServiceAccount(env);
  if (!serviceAccount) {
    throw new RazorpayServiceError(
      'Firebase Admin service account is not configured.',
      503
    );
  }

  let cert;
  let getApps;
  let initializeApp;
  let getAuth;
  let getFirestore;
  try {
    ({ cert, getApps, initializeApp } = await import('firebase-admin/app'));
    ({ getAuth } = await import('firebase-admin/auth'));
    ({ getFirestore } = await import('firebase-admin/firestore'));
  } catch (error) {
    throw new RazorpayServiceError(
      error instanceof Error && error.message
        ? `Firebase Admin runtime unavailable: ${error.message}`
        : 'Firebase Admin runtime unavailable on this server.',
      503
    );
  }

  const app =
    getApps().find((candidate) => candidate.name === APP_NAME) ||
    initializeApp(
      {
        credential: cert(serviceAccount),
        projectId: serviceAccount.projectId,
      },
      APP_NAME
    );

  return {
    auth: getAuth(app),
    db: getFirestore(app),
  };
}

export async function authenticateFirebaseRequest(req, auth) {
  const authorization = req.headers?.authorization || req.headers?.Authorization;
  const match = typeof authorization === 'string'
    ? authorization.match(/^Bearer\s+(.+)$/i)
    : null;
  if (!match) {
    throw new RazorpayServiceError('Sign in before placing your order.', 401);
  }

  try {
    const decoded = await auth.verifyIdToken(match[1]);
    if (!decoded.uid) {
      throw new Error('Missing uid claim.');
    }
    return { uid: decoded.uid, email: decoded.email || '' };
  } catch {
    throw new RazorpayServiceError('Your sign-in has expired. Please sign in again.', 401);
  }
}
