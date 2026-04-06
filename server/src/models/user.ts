import { getDb } from '../utils/db.js';
import { User, UserSettings } from '../types/index.js';
import { hashPassword, generateUserId } from '../utils/auth.js';

export async function createUser(
  username: string, 
  password: string, 
  nickname?: string
): Promise<User | null> {
  const db = await getDb();
  
  try {
    const id = generateUserId();
    const passwordHash = await hashPassword(password);
    
    await db.run(
      `INSERT INTO users (id, username, password_hash, nickname, daily_goal, basic_threshold, premium_threshold, basic_reward, premium_reward)
       VALUES (?, ?, ?, ?, 7000, 7000, 10000, 20, 50)`,
      [id, username, passwordHash, nickname || username]
    );
    
    return await getUserById(id);
  } catch (error) {
    console.error('Create user error:', error);
    return null;
  }
}

export async function getUserById(id: string): Promise<User | null> {
  const db = await getDb();
  
  const row = await db.get(
    `SELECT * FROM users WHERE id = ?`,
    [id]
  );
  
  if (!row) return null;
  
  return mapUserRow(row);
}

export async function getUserByUsername(username: string): Promise<User | null> {
  const db = await getDb();
  
  const row = await db.get(
    `SELECT * FROM users WHERE username = ?`,
    [username]
  );
  
  if (!row) return null;
  
  return mapUserRow(row);
}

export async function updateUserSettings(
  userId: string, 
  settings: Partial<UserSettings>
): Promise<boolean> {
  const db = await getDb();
  
  const fields: string[] = [];
  const values: any[] = [];
  
  if (settings.dailyGoal !== undefined) {
    fields.push('daily_goal = ?');
    values.push(settings.dailyGoal);
  }
  if (settings.basicThreshold !== undefined) {
    fields.push('basic_threshold = ?');
    values.push(settings.basicThreshold);
  }
  if (settings.premiumThreshold !== undefined) {
    fields.push('premium_threshold = ?');
    values.push(settings.premiumThreshold);
  }
  if (settings.basicReward !== undefined) {
    fields.push('basic_reward = ?');
    values.push(settings.basicReward);
  }
  if (settings.premiumReward !== undefined) {
    fields.push('premium_reward = ?');
    values.push(settings.premiumReward);
  }
  if (settings.targetWeight !== undefined) {
    fields.push('target_weight = ?');
    values.push(settings.targetWeight);
  }
  if (settings.height !== undefined) {
    fields.push('height = ?');
    values.push(settings.height);
  }
  
  if (fields.length === 0) return false;
  
  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(userId);
  
  try {
    await db.run(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return true;
  } catch (error) {
    console.error('Update user settings error:', error);
    return false;
  }
}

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

export function sanitizeUser(user: User): Omit<User, 'passwordHash'> {
  const { passwordHash, ...sanitized } = user;
  return sanitized;
}
