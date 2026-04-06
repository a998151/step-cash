import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  createOrUpdateRecord,
  getRecordByUserAndDate,
  getRecordsByUser,
} from '../../lib/models/record.js';
import { authenticateToken, AuthenticatedRequest } from '../../lib/utils/auth-middleware.js';
import { calculateReward } from '../../lib/calculate.js';
import { initDatabase } from '../../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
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

    // GET 请求 - 获取记录列表
    if (req.method === 'GET') {
      const { startDate, endDate, limit, offset } = req.query;

      const records = await getRecordsByUser(user.id, {
        startDate: startDate as string,
        endDate: endDate as string,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });

      return res.json({ records });
    }

    // POST 请求 - 创建或更新记录
    if (req.method === 'POST') {
      const { date, steps, weight } = req.body;

      if (!date) {
        return res.status(400).json({ error: 'Date is required' });
      }

      // 计算收益
      let rewardData = {};
      if (steps !== undefined) {
        const calculation = calculateReward(
          steps,
          user.basicThreshold,
          user.premiumThreshold,
          user.basicReward,
          user.premiumReward
        );
        rewardData = {
          steps,
          reward: calculation.reward,
          achieved: calculation.achieved,
          level: calculation.level,
        };
      }

      const record = await createOrUpdateRecord(user.id, date, {
        ...rewardData,
        weight,
      });

      if (!record) {
        return res.status(500).json({ error: 'Failed to save record' });
      }

      return res.json({ record });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Records error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
