import app from './app.js';
import { env } from './config/env.js';
import { initFirebaseAdmin } from './config/firebase.js';

// In production, refuse to start if Firebase Admin credentials are missing.
initFirebaseAdmin();

app.listen(env.port, () => {
  console.log(`LIFEBridge AI backend listening on http://localhost:${env.port}`);
});
