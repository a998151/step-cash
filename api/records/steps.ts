import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createOrUpdateRecord } from '../../lib/models/record.js';
import { authenticateToken, AuthenticatedRequest } from '../../lib/utils/auth-middleware.js';
import { calculateReward } from '../../lib/calculate.js';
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

    const user = (req as AuthenticatedRequest).user!;

    const { date, steps } = req.body;

    if (!date || steps === undefined) {
      return res.status(400).json({ error: 'Date and steps are required' });
    }

    // 计算收益
    const calculation = calculateReward(
      steps,
      user.basicThreshold,
      user.premiumThreshold,
      user.basicReward,
      user.premiumReward
    );

    const record = await createOrUpdateRecord(user.id, date, {
      steps,
      reward: calculation.reward,
      achieved: calculation.achieved,
      level: calculation.level,
    });

    if (!record) {
      return res.status(500).json({ error: 'Failed to save steps' });
    }

    return res.json({
      record,
      calculation,
    });
  } catch (error) {
    console.error('Save steps error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
