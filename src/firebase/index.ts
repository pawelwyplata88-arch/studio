'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore'

// IMPORTANT: DO NOT MODIFY THIS FUNCTION
export function initializeFirebase() {
  const isConfigAvailable = firebaseConfig && firebaseConfig.projectId;

  if (getApps().length) {
    return getSdks(getApp());
  }

  // With App Hosting, the config is provided through environment variables.
  // Without it, we fall back to the firebaseConfig object.
  const app = initializeApp(isConfigAvailable ? firebaseConfig : undefined);
  return getSdks(app);
}

function getSdks(firebaseApp: FirebaseApp) {
  const firestore = getFirestore(firebaseApp);
  const auth = getAuth(firebaseApp);
  
  // Connect to emulators in development
  if (process.env.NODE_ENV === 'development') {
    // Check if not already connected
    // @ts-ignore - _settings is not a public property but we can use it to check
    if (!firestore._settings.host) {
        connectFirestoreEmulator(firestore, 'localhost', 8080);
        console.log("Firestore connected to emulator");
    }
    // @ts-ignore - emulatorConfig is not a public property
    if (!auth.emulatorConfig) {
      try {
        connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
        console.log("Auth connected to emulator");
      } catch (e) {
        // May fail if already connected in a hot-reload scenario
        console.warn("Auth emulator connection failed. It might be already connected.", e);
      }
    }
  }
  
  return {
    firebaseApp,
    auth,
    firestore,
  };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
// export * from './non-blocking-updates'; We will use server actions instead
// export * from './non-blocking-login';
export * from './errors';
export * from './error-emitter';
