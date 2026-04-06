import type { VercelRequest, VercelResponse } from '@vercel/node';
import { sql } from '../../../lib/db.js';
import { authenticateToken, AuthenticatedRequest } from '../../../lib/utils/auth-middleware.js';
import { initDatabase } from '../../../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 初始化数据库
    await initDatabase();

    // 验证 token
    const isAuthenticated = await authenticateToken(req as AuthenticatedRequest, res);
    if (!isAuthenticated) return;

    const user = (req as AuthenticatedRequest).user!;
    const { month } = req.query;

    if (!month || typeof month !== 'string') {
      return res.status(400).json({ error: 'Month parameter is required (YYYY-MM)' });
    }

    const startDate = `${month}-01`;
    const endDate = `${month}-31`;

    // 获取月度统计
    const stats = await sql`
      SELECT
        COUNT(*) as total_days,
        SUM(CASE WHEN achieved = true THEN 1 ELSE 0 END) as achieved_days,
        SUM(steps) as total_steps,
        AVG(steps) as avg_steps,
        SUM(reward) as total_reward,
        MAX(steps) as max_steps,
        MIN(CASE WHEN steps > 0 THEN steps END) as min_steps
      FROM daily_records
      WHERE user_id = ${user.id}
        AND date >= ${startDate}
        AND date <= ${endDate}
    `;

    // 获取等级分布
    const levelStats = await sql`
      SELECT
        level,
        COUNT(*) as count
      FROM daily_records
      WHERE user_id = ${user.id}
        AND date >= ${startDate}
        AND date <= ${endDate}
      GROUP BY level
    `;

    const row = stats.rows[0];

    return res.json({
      month,
      stats: {
        totalDays: parseInt(row.total_days) || 0,
        achievedDays: parseInt(row.achieved_days) || 0,
        totalSteps: parseInt(row.total_steps) || 0,
        avgSteps: Math.round(parseFloat(row.avg_steps) || 0),
        totalReward: parseInt(row.total_reward) || 0,
        maxSteps: parseInt(row.max_steps) || 0,
        minSteps: parseInt(row.min_steps) || 0,
      },
      levelDistribution: levelStats.rows.reduce((acc: any, row: any) => {
        acc[row.level] = parseInt(row.count);
        return acc;
      }, {}),
    });
  } catch (error) {
    console.error('Monthly stats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
