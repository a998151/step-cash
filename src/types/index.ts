export type RewardLevel = 'none' | 'basic' | 'premium';

export interface DailyRecord {
  date: string;
  steps: number;
  reward: number;
  achieved: boolean;
  level: RewardLevel;
  weight?: number; // 体重（kg）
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

export interface Settings {
  dailyGoal: number;
  basicThreshold: number;
  premiumThreshold: number;
  basicReward: number;
  premiumReward: number;
  darkMode: boolean;
  targetWeight?: number; // 目标体重
  height?: number; // 身高（cm），用于计算BMI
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

export interface AppData {
  dailyRecords: DailyRecord[];
  settings: Settings;
}

export type Tab = 'dashboard' | 'statistics' | 'settings';
