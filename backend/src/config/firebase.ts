import {
  initializeApp,
  getApps,
  cert,
  applicationDefault,
  type App,
} from 'firebase-admin/app';

let appInstance: App | null = null;

export function isFirebaseConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      (process.env.FIREBASE_PROJECT_ID &&
        (process.env.FIRESTORE_EMULATOR_HOST ||
          (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY)))
  );
}

export function initFirebaseAdmin(): App | null {
  if (appInstance) return appInstance;
  if (getApps().length > 0) {
    appInstance = getApps()[0];
    return appInstance;
  }

  if (!isFirebaseConfigured()) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error(
        'Firebase Admin credentials are required in production. Refusing to start.'
      );
    }
    return null;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const storageBucket =
    process.env.FIREBASE_STORAGE_BUCKET ||
    (projectId ? `${projectId}.appspot.com` : undefined);

  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    appInstance = initializeApp({
      credential: applicationDefault(),
      ...(projectId ? { projectId } : {}),
      ...(storageBucket ? { storageBucket } : {}),
    });
  } else if (
    process.env.FIRESTORE_EMULATOR_HOST ||
    process.env.FIREBASE_AUTH_EMULATOR_HOST
  ) {
    appInstance = initializeApp({ projectId, storageBucket });
  } else {
    appInstance = initializeApp({
      credential: cert({
        projectId: projectId!,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
        privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, '\n'),
      }),
      storageBucket,
    });
  }

  return appInstance;
}
