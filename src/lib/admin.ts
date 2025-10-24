import * as admin from 'firebase-admin';

let adminAuth: admin.auth.Auth | null = null;
let adminDb: admin.firestore.Firestore | null = null;

function initAdmin() {
  if (!admin.apps.length) {
    const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

    if (!serviceAccount) {
      console.warn('FIREBASE_SERVICE_ACCOUNT not set - admin features disabled');
      return;
    }

    try {
      const parsed = JSON.parse(serviceAccount);
      admin.initializeApp({
        credential: admin.credential.cert(parsed),
      });
    } catch (error) {
      console.error('Failed to initialize Firebase Admin:', error);
      return;
    }
  }

  adminAuth = admin.auth();
  adminDb = admin.firestore();
}

// Only initialize if not in build time
if (typeof window === 'undefined' && process.env.NODE_ENV !== 'test') {
  initAdmin();
}

export { adminAuth, adminDb };
export default admin;
