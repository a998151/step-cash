import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createUser, getUserByUsername, sanitizeUser } from '../../lib/models/user.js';
import { generateToken } from '../../lib/auth.js';
import { initDatabase } from '../../lib/db.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 设置 CORS 头
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // 初始化数据库
    await initDatabase();

    const { username, password, nickname } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ error: 'Username must be 3-20 characters' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // 检查用户是否存在
    const existingUser = await getUserByUsername(username);
    if (existingUser) {
      return res.status(409).json({ error: 'Username already exists' });
    }

    // 创建用户
    const user = await createUser(username, password, nickname);

    if (!user) {
      return res.status(500).json({ error: 'Failed to create user' });
    }

    // 生成 token
    const token = generateToken(user);

    return res.status(201).json({
      message: 'User created successfully',
      user: sanitizeUser(user),
      token,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
