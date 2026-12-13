import 'dotenv/config';
import { getAuth } from 'firebase-admin/auth';
import { initFirebaseAdmin } from '../config/firebase.js';

const ALLOWED_ADMIN_EMAIL = 'admin@gmail.com';

async function main() {
  const uid = process.argv[2]?.trim();
  if (!uid) {
    console.error('Usage: npm run provision:admin -- <FIREBASE_UID>');
    process.exit(1);
  }

  const app = initFirebaseAdmin();
  if (!app) {
    console.error('Firebase Admin is not configured. Check backend/.env.');
    process.exit(1);
  }

  const auth = getAuth(app);
  const user = await auth.getUser(uid);

  if (user.email !== ALLOWED_ADMIN_EMAIL) {
    console.error(
      `Refusing to provision ADMIN: user email (${user.email ?? 'none'}) does not match ${ALLOWED_ADMIN_EMAIL}.`
    );
    process.exit(1);
  }

  const existingClaims = user.customClaims ?? {};
  await auth.setCustomUserClaims(uid, {
    ...existingClaims,
    role: 'ADMIN',
  });

  console.log('ADMIN role provisioned successfully:');
  console.log('  UID:', user.uid);
  console.log('  Email:', user.email);
  console.log('  Role: ADMIN');
}

main().catch((err) => {
  console.error('Failed to provision ADMIN role:', err instanceof Error ? err.message : err);
  process.exit(1);
});
