import { sql } from '@vercel/postgres';

// 初始化数据库表
export async function initDatabase() {
  try {
    // 创建 users 表
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        nickname TEXT,
        avatar TEXT,
        target_weight REAL,
        height REAL,
        daily_goal INTEGER DEFAULT 7000,
        basic_threshold INTEGER DEFAULT 7000,
        premium_threshold INTEGER DEFAULT 10000,
        basic_reward INTEGER DEFAULT 20,
        premium_reward INTEGER DEFAULT 50,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

    // 创建 daily_records 表
    await sql`
      CREATE TABLE IF NOT EXISTS daily_records (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        date TEXT NOT NULL,
        steps INTEGER DEFAULT 0,
        reward INTEGER DEFAULT 0,
        achieved BOOLEAN DEFAULT FALSE,
        level TEXT DEFAULT 'none',
        weight REAL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        UNIQUE(user_id, date)
      )
    `;

    // 创建索引
    await sql`
      CREATE INDEX IF NOT EXISTS idx_records_user_date ON daily_records(user_id, date)
    `;
    await sql`
      CREATE INDEX IF NOT EXISTS idx_records_date ON daily_records(date)
    `;

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

export { sql };
