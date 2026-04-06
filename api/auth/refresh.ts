import type { VercelRequest, VercelResponse } from '@vercel/node';
import { generateToken } from '../../lib/auth.js';
import { authenticateToken, AuthenticatedRequest } from '../../lib/utils/auth-middleware.js';
import { initDatabase } from '../../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 初始化数据库
    await initDatabase();

    // 验证 token
    const isAuthenticated = await authenticateToken(req as AuthenticatedRequest, res);
    if (!isAuthenticated) return;

    const user = (req as AuthenticatedRequest).user;

    // 生成新 token
    const token = generateToken(user!);

    return res.json({ token });
  } catch (error) {
    console.error('Refresh token error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
