import { initializeApp, getApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { firebaseConfig } from './config';

// This is a server-side file.

const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT
  ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
  : undefined;

let firebaseAdminApp: App;

if (serviceAccount) {
  if (!getApps().length) {
    firebaseAdminApp = initializeApp({
      credential: cert(serviceAccount),
      databaseURL: `https://${firebaseConfig.projectId}.firebaseio.com`,
    });
  } else {
    firebaseAdminApp = getApp();
  }
} else if (process.env.NODE_ENV !== 'production') {
  // For local development without service account, use a basic initialization
  // This will have limited permissions but can be useful for some server tasks.
  if (!getApps().length) {
    firebaseAdminApp = initializeApp({ projectId: firebaseConfig.projectId });
  } else {
    firebaseAdminApp = getApp();
  }
  console.warn("Firebase Admin SDK initialized without a service account. This is for local development only.");
} else {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is not set. Unable to initialize Firebase Admin SDK.');
}


const auth = getAuth(firebaseAdminApp);
const firestore = getFirestore(firebaseAdminApp);

export const getFirebase = async () => {
  return { auth, firestore };
};
