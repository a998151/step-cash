import type { VercelRequest, VercelResponse } from '@vercel/node';
import { verifyToken } from '../auth.js';
import { getUserById } from '../models/user.js';
import { User } from '../types.js';

export interface AuthenticatedRequest extends VercelRequest {
  user?: User;
}

export async function authenticateToken(
  req: AuthenticatedRequest,
  res: VercelResponse
): Promise<boolean> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Access token required' });
    return false;
  }

  const token = authHeader.substring(7);
  const payload = verifyToken(token);

  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired token' });
    return false;
  }

  const user = await getUserById(payload.userId);

  if (!user) {
    res.status(401).json({ error: 'User not found' });
    return false;
  }

  req.user = user;
  return true;
}
