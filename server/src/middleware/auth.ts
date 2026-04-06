import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/auth.js';
import { getUserById } from '../models/user.js';
import { User } from '../types/index.js';

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({ error: 'Access token required' });
    return;
  }

  const decoded = verifyToken(token);
  
  if (!decoded) {
    res.status(403).json({ error: 'Invalid or expired token' });
    return;
  }

  const user = await getUserById(decoded.userId);
  
  if (!user) {
    res.status(403).json({ error: 'User not found' });
    return;
  }

  req.user = user;
  next();
}

export function optionalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    next();
    return;
  }

  const decoded = verifyToken(token);
  
  if (decoded) {
    getUserById(decoded.userId).then(user => {
      if (user) {
        req.user = user;
      }
      next();
    });
  } else {
    next();
  }
}
