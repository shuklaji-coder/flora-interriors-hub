import { RazorpayServiceError } from './razorpayService.mjs';
import {
  getSecurePaymentStatus,
  isFirebaseAdminConfigured,
  parseServiceAccount,
} from './paymentStatus.mjs';

export {
  getSecurePaymentStatus,
  isFirebaseAdminConfigured,
  parseServiceAccount,
};

const APP_NAME = 'flora-shop-backend';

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
