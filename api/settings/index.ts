import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sanitizeUser, updateUserSettings } from '../../lib/models/user.js';
import { authenticateToken, AuthenticatedRequest } from '../../lib/utils/auth-middleware.js';
import { initDatabase } from '../../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, PATCH, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    // 初始化数据库
    await initDatabase();

    // 验证 token
    const isAuthenticated = await authenticateToken(req as AuthenticatedRequest, res);
    if (!isAuthenticated) return;

    const user = (req as AuthenticatedRequest).user!;

    // GET 请求 - 获取用户设置
    if (req.method === 'GET') {
      return res.json({
        settings: sanitizeUser(user),
      });
    }

    // PATCH 请求 - 更新用户设置
    if (req.method === 'PATCH') {
      const {
        dailyGoal,
        basicThreshold,
        premiumThreshold,
        basicReward,
        premiumReward,
        targetWeight,
        height,
        nickname,
        avatar,
      } = req.body;

      const success = await updateUserSettings(user.id, {
        dailyGoal,
        basicThreshold,
        premiumThreshold,
        basicReward,
        premiumReward,
        targetWeight,
        height,
        nickname,
        avatar,
      });

      if (!success) {
        return res.status(500).json({ error: 'Failed to update settings' });
      }

      return res.json({ message: 'Settings updated successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Settings error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
