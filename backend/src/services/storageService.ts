import fs from 'fs';
import path from 'path';
import { getStorage } from 'firebase-admin/storage';
import { initFirebaseAdmin } from '../config/firebase.js';
import { env } from '../config/env.js';

export async function uploadEvidenceToStorage(
  incidentId: string,
  localFilePath: string,
  storedFilename: string,
  mimeType: string
): Promise<string> {
  // 1. Prefer Filestack backend-mediated upload when FILESTACK_API_KEY is configured
  if (env.filestackApiKey) {
    const fileBuffer = fs.readFileSync(localFilePath);
    const res = await fetch(
      `https://www.filestackapi.com/api/store/S3?key=${encodeURIComponent(env.filestackApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': mimeType },
        body: fileBuffer,
      }
    );

    if (!res.ok) {
      throw new Error(`Filestack upload failed with status ${res.status}`);
    }

    const data = (await res.json()) as { url?: string };
    const handle = data.url ? data.url.split('/').pop() : undefined;
    if (!handle) {
      throw new Error('Filestack response did not include a valid file handle.');
    }

    try {
      fs.unlinkSync(localFilePath);
    } catch {
      // Ignore cleanup errors
    }

    return `filestack:${handle}`;
  }

  // 2. Fallback to local dev storage if Firebase Storage is not configured
  const app = initFirebaseAdmin();
  if (!app || !process.env.FIREBASE_STORAGE_BUCKET) {
    return storedFilename;
  }

  const bucket = getStorage(app).bucket();
  const objectPath = `incidents/${incidentId}/${storedFilename}`;

  await bucket.upload(localFilePath, {
    destination: objectPath,
    metadata: {
      contentType: mimeType,
    },
  });

  try {
    fs.unlinkSync(localFilePath);
  } catch {
    // Ignore cleanup errors
  }

  return objectPath;
}

export async function readEvidenceBuffer(storedFilename: string): Promise<Buffer | null> {
  if (storedFilename.startsWith('filestack:')) {
    const handle = storedFilename.slice('filestack:'.length);
    try {
      const res = await fetch(`https://cdn.filestackcontent.com/${encodeURIComponent(handle)}`);
      if (!res.ok) return null;
      const arr = await res.arrayBuffer();
      return Buffer.from(arr);
    } catch {
      return null;
    }
  }

  const app = initFirebaseAdmin();
  if (app && storedFilename.startsWith('incidents/')) {
    try {
      const [buffer] = await getStorage(app).bucket().file(storedFilename).download();
      return buffer;
    } catch {
      return null;
    }
  }

  const safePath = path.resolve(env.uploadDir, path.basename(storedFilename));
  if (!fs.existsSync(safePath)) return null;
  return fs.readFileSync(safePath);
}
