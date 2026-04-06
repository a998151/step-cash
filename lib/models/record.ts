import { sql } from '../db.js';
import { DailyRecord, RewardLevel } from '../types.js';
import { generateRecordId } from '../auth.js';

// 创建或更新记录
export async function createOrUpdateRecord(
  userId: string,
  date: string,
  data: {
    steps?: number;
    reward?: number;
    achieved?: boolean;
    level?: RewardLevel;
    weight?: number;
  }
): Promise<DailyRecord | null> {
  // 检查记录是否存在
  const existing = await sql`
    SELECT * FROM daily_records WHERE user_id = ${userId} AND date = ${date}
  `;

  try {
    if (existing.rowCount && existing.rowCount > 0) {
      // 更新现有记录
      const row = existing.rows[0];
      const updates: string[] = [];

      if (data.steps !== undefined) {
        updates.push(`steps = ${data.steps}`);
      }
      if (data.reward !== undefined) {
        updates.push(`reward = ${data.reward}`);
      }
      if (data.achieved !== undefined) {
        updates.push(`achieved = ${data.achieved}`);
      }
      if (data.level !== undefined) {
        updates.push(`level = '${data.level}'`);
      }
      if (data.weight !== undefined) {
        updates.push(`weight = ${data.weight}`);
      }

      if (updates.length === 0) return mapRecordRow(row);

      const query = `
        UPDATE daily_records
        SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP
        WHERE id = '${row.id}'
      `;
      await sql.query(query);

      return await getRecordById(row.id);
    } else {
      // 创建新记录
      const id = generateRecordId();

      await sql`
        INSERT INTO daily_records (id, user_id, date, steps, reward, achieved, level, weight)
        VALUES (
          ${id}, ${userId}, ${date},
          ${data.steps || 0}, ${data.reward || 0},
          ${data.achieved || false}, ${data.level || 'none'}, ${data.weight || null}
        )
      `;

      return await getRecordById(id);
    }
  } catch (error) {
    console.error('Create/Update record error:', error);
    return null;
  }
}

// 根据 ID 获取记录
export async function getRecordById(id: string): Promise<DailyRecord | null> {
  const result = await sql`SELECT * FROM daily_records WHERE id = ${id}`;

  if (result.rowCount === 0) return null;

  return mapRecordRow(result.rows[0]);
}

// 根据用户和日期获取记录
export async function getRecordByUserAndDate(
  userId: string,
  date: string
): Promise<DailyRecord | null> {
  const result = await sql`
    SELECT * FROM daily_records WHERE user_id = ${userId} AND date = ${date}
  `;

  if (result.rowCount === 0) return null;

  return mapRecordRow(result.rows[0]);
}

// 获取用户记录列表
export async function getRecordsByUser(
  userId: string,
  options?: {
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }
): Promise<DailyRecord[]> {
  let query = `SELECT * FROM daily_records WHERE user_id = '${userId}'`;

  if (options?.startDate) {
    query += ` AND date >= '${options.startDate}'`;
  }

  if (options?.endDate) {
    query += ` AND date <= '${options.endDate}'`;
  }

  query += ` ORDER BY date DESC`;

  if (options?.limit) {
    query += ` LIMIT ${options.limit}`;

    if (options?.offset) {
      query += ` OFFSET ${options.offset}`;
    }
  }

  const result = await sql.query(query);
  return result.rows.map(mapRecordRow);
}

// 删除记录
export async function deleteRecord(userId: string, date: string): Promise<boolean> {
  try {
    await sql`
      DELETE FROM daily_records WHERE user_id = ${userId} AND date = ${date}
    `;
    return true;
  } catch (error) {
    console.error('Delete record error:', error);
    return false;
  }
}

// 映射数据库行到 DailyRecord 对象
function mapRecordRow(row: any): DailyRecord {
  return {
    id: row.id,
    userId: row.user_id,
    date: row.date,
    steps: row.steps,
    reward: row.reward,
    achieved: Boolean(row.achieved),
    level: row.level as RewardLevel,
    weight: row.weight,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
