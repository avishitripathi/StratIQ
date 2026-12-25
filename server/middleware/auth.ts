import { NextFunction, Request, Response } from 'express';
import { adminAuth, isAuthVerifierReady } from '../config/firebaseAdmin.ts';

export interface AuthenticatedUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isAuthVerifierReady || !adminAuth) {
    res.status(503).json({
      error: 'Authentication service is not configured.',
      code: 'AUTH_NOT_CONFIGURED',
    });
    return;
  }

  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({
      error: 'Missing authentication token.',
      code: 'UNAUTHORIZED',
    });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token || token.length > 8192) {
    res.status(401).json({
      error: 'Invalid authentication token.',
      code: 'INVALID_TOKEN',
    });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email ?? '',
      emailVerified: Boolean(decoded.email_verified),
      name:
        typeof decoded.name === 'string' && decoded.name.trim().length > 0
          ? decoded.name.trim()
          : (decoded.email ?? 'User').split('@')[0],
    };
    next();
  } catch (error) {
    const errCode =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code: unknown }).code)
        : '';
    const isExpired = errCode.includes('expired');
    res.status(401).json({
      error: isExpired
        ? 'Your session has expired. Please sign in again.'
        : 'Unable to verify authentication token.',
      code: isExpired ? 'TOKEN_EXPIRED' : 'INVALID_TOKEN',
    });
  }
}
