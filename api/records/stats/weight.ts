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
    const { days } = req.query;

    const daysCount = days ? parseInt(days as string) : 30;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - daysCount);
    const startDateStr = startDate.toISOString().split('T')[0];

    // 获取体重记录
    const result = await sql`
      SELECT date, weight
      FROM daily_records
      WHERE user_id = ${user.id}
        AND date >= ${startDateStr}
        AND weight IS NOT NULL
      ORDER BY date ASC
    `;

    const records = result.rows.map((row: any) => ({
      date: row.date,
      weight: parseFloat(row.weight),
    }));

    // 计算统计信息
    let stats = null;
    if (records.length > 0) {
      const weights = records.map((r: any) => r.weight);
      stats = {
        first: weights[0],
        last: weights[weights.length - 1],
        min: Math.min(...weights),
        max: Math.max(...weights),
        avg: parseFloat((weights.reduce((a: number, b: number) => a + b, 0) / weights.length).toFixed(2)),
        change: parseFloat((weights[weights.length - 1] - weights[0]).toFixed(2)),
      };
    }

    return res.json({
      records,
      stats,
    });
  } catch (error) {
    console.error('Weight stats error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
