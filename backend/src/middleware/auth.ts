import { NextFunction, Request, Response } from 'express';
import { getAuth } from 'firebase-admin/auth';
import { initFirebaseAdmin } from '../config/firebase.js';

export type UserRole = 'ADMIN' | 'COORDINATOR';

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export type TokenVerifier = (token: string) => Promise<{
  uid: string;
  email?: string;
  role?: unknown;
}>;

export function createRequireAuth(verifierOverride?: TokenVerifier) {
  return async (req: Request, res: Response, next: NextFunction) => {
    let adminSdk = null;
    if (!verifierOverride) {
      try {
        adminSdk = initFirebaseAdmin();
      } catch {
        res.status(500).json({ error: 'Authentication service is not configured.' });
        return;
      }

      if (!adminSdk) {
        if (process.env.NODE_ENV === 'development') {
          req.user = {
            uid: 'dev-coordinator',
            email: 'dev@lifebridge.local',
            role: 'COORDINATOR',
          };
          next();
          return;
        }
        res.status(500).json({ error: 'Authentication service is not configured.' });
        return;
      }
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Missing or invalid Authorization header.' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Missing or invalid Authorization header.' });
      return;
    }

    try {
      const decoded = verifierOverride
        ? await verifierOverride(token)
        : await getAuth(adminSdk!).verifyIdToken(token);

      const role: UserRole = decoded.role === 'ADMIN' ? 'ADMIN' : 'COORDINATOR';
      req.user = {
        uid: decoded.uid,
        email: decoded.email,
        role,
      };
      next();
    } catch {
      res.status(401).json({ error: 'Unauthorized: invalid or expired token.' });
    }
  };
}

export const requireAuth = createRequireAuth();

export const requireRole = (roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ error: 'Forbidden: insufficient permissions.' });
      return;
    }
    next();
  };
};
