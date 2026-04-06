// 用户类型
export interface User {
  id: string;
  username: string;
  passwordHash: string;
  nickname?: string;
  avatar?: string;
  targetWeight?: number;
  height?: number;
  dailyGoal: number;
  basicThreshold: number;
  premiumThreshold: number;
  basicReward: number;
  premiumReward: number;
  createdAt: string;
  updatedAt: string;
}

// 用户设置类型
export interface UserSettings {
  dailyGoal?: number;
  basicThreshold?: number;
  premiumThreshold?: number;
  basicReward?: number;
  premiumReward?: number;
  targetWeight?: number;
  height?: number;
  nickname?: string;
  avatar?: string;
}

// 奖励等级
export type RewardLevel = 'none' | 'basic' | 'premium';

// 每日记录类型
export interface DailyRecord {
  id: string;
  userId: string;
  date: string;
  steps: number;
  reward: number;
  achieved: boolean;
  level: RewardLevel;
  weight?: number;
  createdAt: string;
  updatedAt: string;
}

// 计算收益结果
export interface RewardCalculation {
  reward: number;
  achieved: boolean;
  level: RewardLevel;
}
