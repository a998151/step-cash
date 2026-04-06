export type RewardLevel = 'none' | 'basic' | 'premium';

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

export interface UserSettings {
  dailyGoal: number;
  basicThreshold: number;
  premiumThreshold: number;
  basicReward: number;
  premiumReward: number;
  targetWeight?: number;
  height?: number;
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface MonthlyStats {
  currentMonth: string;
  totalReward: number;
  totalSteps: number;
  totalDays: number;
  premiumDays: number;
  basicDays: number;
  consecutiveDays: number;
}

export interface WeightStats {
  currentWeight?: number;
  previousWeight?: number;
  weightChange: number;
  minWeight?: number;
  maxWeight?: number;
  avgWeight: number;
  daysWithWeight: number;
}
