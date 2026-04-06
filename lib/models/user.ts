import { sql } from '../db.js';
import { User, UserSettings } from '../types.js';
import { hashPassword, generateUserId } from '../auth.js';

// 创建用户
export async function createUser(
  username: string,
  password: string,
  nickname?: string
): Promise<User | null> {
  try {
    const id = generateUserId();
    const passwordHash = await hashPassword(password);

    await sql`
      INSERT INTO users (
        id, username, password_hash, nickname,
        daily_goal, basic_threshold, premium_threshold, basic_reward, premium_reward
      )
      VALUES (
        ${id}, ${username}, ${passwordHash}, ${nickname || username},
        7000, 7000, 10000, 20, 50
      )
    `;

    return await getUserById(id);
  } catch (error) {
    console.error('Create user error:', error);
    return null;
  }
}

// 根据 ID 获取用户
export async function getUserById(id: string): Promise<User | null> {
  const result = await sql`SELECT * FROM users WHERE id = ${id}`;

  if (result.rowCount === 0) return null;

  return mapUserRow(result.rows[0]);
}

// 根据用户名获取用户
export async function getUserByUsername(username: string): Promise<User | null> {
  const result = await sql`SELECT * FROM users WHERE username = ${username}`;

  if (result.rowCount === 0) return null;

  return mapUserRow(result.rows[0]);
}

// 更新用户设置
export async function updateUserSettings(
  userId: string,
  settings: Partial<UserSettings>
): Promise<boolean> {
  const updates: string[] = [];

  if (settings.dailyGoal !== undefined) {
    updates.push(`daily_goal = ${settings.dailyGoal}`);
  }
  if (settings.basicThreshold !== undefined) {
    updates.push(`basic_threshold = ${settings.basicThreshold}`);
  }
  if (settings.premiumThreshold !== undefined) {
    updates.push(`premium_threshold = ${settings.premiumThreshold}`);
  }
  if (settings.basicReward !== undefined) {
    updates.push(`basic_reward = ${settings.basicReward}`);
  }
  if (settings.premiumReward !== undefined) {
    updates.push(`premium_reward = ${settings.premiumReward}`);
  }
  if (settings.targetWeight !== undefined) {
    updates.push(`target_weight = ${settings.targetWeight}`);
  }
  if (settings.height !== undefined) {
    updates.push(`height = ${settings.height}`);
  }
  if (settings.nickname !== undefined) {
    updates.push(`nickname = '${settings.nickname.replace(/'/g, "''")}'`);
  }
  if (settings.avatar !== undefined) {
    updates.push(`avatar = '${settings.avatar.replace(/'/g, "''")}'`);
  }

  if (updates.length === 0) return false;

  try {
    const query = `
      UPDATE users
      SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = '${userId}'
    `;
    await sql.query(query);
    return true;
  } catch (error) {
    console.error('Update user settings error:', error);
    return false;
  }
}

// 映射数据库行到 User 对象
function mapUserRow(row: any): User {
  return {
    id: row.id,
    username: row.username,
    passwordHash: row.password_hash,
    nickname: row.nickname,
    avatar: row.avatar,
    targetWeight: row.target_weight,
    height: row.height,
    dailyGoal: row.daily_goal,
    basicThreshold: row.basic_threshold,
    premiumThreshold: row.premium_threshold,
    basicReward: row.basic_reward,
    premiumReward: row.premium_reward,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

// 移除敏感信息
export function sanitizeUser(user: User): Omit<User, 'passwordHash'> {
  const { passwordHash, ...sanitized } = user;
  return sanitized;
}
