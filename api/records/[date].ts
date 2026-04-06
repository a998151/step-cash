import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getRecordByUserAndDate, deleteRecord } from '../../lib/models/record.js';
import { authenticateToken, AuthenticatedRequest } from '../../lib/utils/auth-middleware.js';
import { initDatabase } from '../../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, DELETE, OPTIONS');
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
    const { date } = req.query;

    if (!date || typeof date !== 'string') {
      return res.status(400).json({ error: 'Date is required' });
    }

    // GET 请求 - 获取指定日期的记录
    if (req.method === 'GET') {
      const record = await getRecordByUserAndDate(user.id, date);

      if (!record) {
        return res.status(404).json({ error: 'Record not found' });
      }

      return res.json({ record });
    }

    // DELETE 请求 - 删除记录
    if (req.method === 'DELETE') {
      const success = await deleteRecord(user.id, date);

      if (!success) {
        return res.status(500).json({ error: 'Failed to delete record' });
      }

      return res.json({ message: 'Record deleted successfully' });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Record error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
