import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';

const JWT_SECRET = process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production';

export interface TokenPayload {
  userId: string;
  username: string;
}

// 密码哈希
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

// 验证密码
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// 生成 JWT Token
export function generateToken(payload: TokenPayload | any): string {
  const tokenPayload = {
    userId: payload.id || payload.userId,
    username: payload.username,
  };
  return jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: '7d' });
}

// 验证 JWT Token
export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    return null;
  }
}

// 生成用户 ID
export function generateUserId(): string {
  return `user_${uuidv4().replace(/-/g, '')}`;
}

// 生成记录 ID
export function generateRecordId(): string {
  return `rec_${uuidv4().replace(/-/g, '')}`;
}
