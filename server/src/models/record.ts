import { getDb } from '../utils/db.js';
import { DailyRecord, RewardLevel } from '../types/index.js';
import { generateRecordId } from '../utils/auth.js';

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
  const db = await getDb();
  
  // Check if record exists
  const existing = await db.get(
    `SELECT * FROM daily_records WHERE user_id = ? AND date = ?`,
    [userId, date]
  );
  
  try {
    if (existing) {
      // Update existing record
      const updates: string[] = [];
      const values: any[] = [];
      
      if (data.steps !== undefined) {
        updates.push('steps = ?');
        values.push(data.steps);
      }
      if (data.reward !== undefined) {
        updates.push('reward = ?');
        values.push(data.reward);
      }
      if (data.achieved !== undefined) {
        updates.push('achieved = ?');
        values.push(data.achieved ? 1 : 0);
      }
      if (data.level !== undefined) {
        updates.push('level = ?');
        values.push(data.level);
      }
      if (data.weight !== undefined) {
        updates.push('weight = ?');
        values.push(data.weight);
      }
      
      if (updates.length === 0) return mapRecordRow(existing);
      
      updates.push('updated_at = CURRENT_TIMESTAMP');
      values.push(existing.id);
      
      await db.run(
        `UPDATE daily_records SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
      
      return await getRecordById(existing.id);
    } else {
      // Create new record
      const id = generateRecordId();
      
      await db.run(
        `INSERT INTO daily_records (id, user_id, date, steps, reward, achieved, level, weight)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          id,
          userId,
          date,
          data.steps || 0,
          data.reward || 0,
          data.achieved ? 1 : 0,
          data.level || 'none',
          data.weight || null,
        ]
      );
      
      return await getRecordById(id);
    }
  } catch (error) {
    console.error('Create/Update record error:', error);
    return null;
  }
}

export async function getRecordById(id: string): Promise<DailyRecord | null> {
  const db = await getDb();
  
  const row = await db.get(
    `SELECT * FROM daily_records WHERE id = ?`,
    [id]
  );
  
  if (!row) return null;
  
  return mapRecordRow(row);
}

export async function getRecordByUserAndDate(
  userId: string, 
  date: string
): Promise<DailyRecord | null> {
  const db = await getDb();
  
  const row = await db.get(
    `SELECT * FROM daily_records WHERE user_id = ? AND date = ?`,
    [userId, date]
  );
  
  if (!row) return null;
  
  return mapRecordRow(row);
}

export async function getRecordsByUser(
  userId: string,
  options?: {
    startDate?: string;
    endDate?: string;
    limit?: number;
    offset?: number;
  }
): Promise<DailyRecord[]> {
  const db = await getDb();
  
  let query = `SELECT * FROM daily_records WHERE user_id = ?`;
  const params: any[] = [userId];
  
  if (options?.startDate) {
    query += ` AND date >= ?`;
    params.push(options.startDate);
  }
  
  if (options?.endDate) {
    query += ` AND date <= ?`;
    params.push(options.endDate);
  }
  
  query += ` ORDER BY date DESC`;
  
  if (options?.limit) {
    query += ` LIMIT ?`;
    params.push(options.limit);
    
    if (options?.offset) {
      query += ` OFFSET ?`;
      params.push(options.offset);
    }
  }
  
  const rows = await db.all(query, params);
  
  return rows.map(mapRecordRow);
}

export async function deleteRecord(userId: string, date: string): Promise<boolean> {
  const db = await getDb();
  
  try {
    await db.run(
      `DELETE FROM daily_records WHERE user_id = ? AND date = ?`,
      [userId, date]
    );
    return true;
  } catch (error) {
    console.error('Delete record error:', error);
    return false;
  }
}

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
