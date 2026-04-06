import type { AppData, DailyRecord, Settings, MonthlyStats, WeightStats } from '../types';

const STORAGE_KEY = 'stepcash_data';

export const defaultSettings: Settings = {
  dailyGoal: 7000,
  basicThreshold: 7000,
  premiumThreshold: 10000,
  basicReward: 20,
  premiumReward: 50,
  darkMode: false,
  targetWeight: 65,
  height: 170,
};

export const loadData = (): AppData => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        dailyRecords: parsed.dailyRecords || [],
        settings: { ...defaultSettings, ...parsed.settings },
      };
    }
  } catch (error) {
    console.error('Failed to load data:', error);
  }
  return {
    dailyRecords: [],
    settings: defaultSettings,
  };
};

export const saveData = (data: AppData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data:', error);
  }
};

export const calculateReward = (steps: number, settings: Settings): { reward: number; level: 'none' | 'basic' | 'premium' } => {
  if (steps >= settings.premiumThreshold) {
    return { reward: settings.premiumReward, level: 'premium' };
  } else if (steps >= settings.basicThreshold) {
    return { reward: settings.basicReward, level: 'basic' };
  }
  return { reward: 0, level: 'none' };
};

export const getTodayString = (): string => {
  return new Date().toISOString().split('T')[0];
};

export const getMonthString = (date: Date = new Date()): string => {
  return date.toISOString().slice(0, 7);
};

export const getDaysInMonth = (year: number, month: number): number => {
  return new Date(year, month, 0).getDate();
};

export const calculateMonthlyStats = (records: DailyRecord[], monthStr: string): MonthlyStats => {
  const monthRecords = records.filter(r => r.date.startsWith(monthStr));
  const sortedRecords = [...monthRecords].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  let totalReward = 0;
  let totalSteps = 0;
  let premiumDays = 0;
  let basicDays = 0;
  let consecutiveDays = 0;
  let maxConsecutive = 0;
  let currentConsecutive = 0;

  sortedRecords.forEach(record => {
    totalReward += record.reward;
    totalSteps += record.steps;
    if (record.level === 'premium') premiumDays++;
    if (record.level === 'basic') basicDays++;

    if (record.achieved) {
      currentConsecutive++;
      maxConsecutive = Math.max(maxConsecutive, currentConsecutive);
    } else {
      currentConsecutive = 0;
    }
  });

  // Calculate current consecutive from today backwards
  let checkDate = new Date();
  while (true) {
    const dateStr = checkDate.toISOString().split('T')[0];
    const record = records.find(r => r.date === dateStr);
    if (record?.achieved) {
      consecutiveDays++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return {
    currentMonth: monthStr,
    totalReward,
    totalSteps,
    totalDays: monthRecords.length,
    premiumDays,
    basicDays,
    consecutiveDays,
  };
};

// 计算体重统计
export const calculateWeightStats = (records: DailyRecord[]): WeightStats => {
  const recordsWithWeight = records.filter(r => r.weight !== undefined);
  
  if (recordsWithWeight.length === 0) {
    return {
      weightChange: 0,
      avgWeight: 0,
      daysWithWeight: 0,
    };
  }

  const sortedByDate = [...recordsWithWeight].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const weights = sortedByDate.map(r => r.weight!);
  const currentWeight = weights[weights.length - 1];
  const previousWeight = weights.length > 1 ? weights[weights.length - 2] : undefined;
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const avgWeight = weights.reduce((a, b) => a + b, 0) / weights.length;

  return {
    currentWeight,
    previousWeight,
    weightChange: previousWeight ? Number((currentWeight - previousWeight).toFixed(1)) : 0,
    minWeight,
    maxWeight,
    avgWeight: Number(avgWeight.toFixed(1)),
    daysWithWeight: recordsWithWeight.length,
  };
};

// 获取最近一次的体重记录
export const getLatestWeight = (records: DailyRecord[]): number | undefined => {
  const recordsWithWeight = records
    .filter(r => r.weight !== undefined)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  return recordsWithWeight[0]?.weight;
};

// 获取某一天的体重记录
export const getWeightForDate = (records: DailyRecord[], dateStr: string): number | undefined => {
  return records.find(r => r.date === dateStr)?.weight;
};

// 计算 BMI
export const calculateBMI = (weight: number, heightCm: number): number => {
  return Number((weight / ((heightCm / 100) ** 2)).toFixed(1));
};

// 获取 BMI 状态
export const getBMIStatus = (bmi: number): { text: string; color: string; range: string } => {
  if (bmi < 18.5) return { text: '偏瘦', color: 'text-yellow-400', range: '< 18.5' };
  if (bmi < 24) return { text: '正常', color: 'text-green-400', range: '18.5 - 23.9' };
  if (bmi < 28) return { text: '超重', color: 'text-orange-400', range: '24 - 27.9' };
  return { text: '肥胖', color: 'text-red-400', range: '≥ 28' };
};

export const exportToCSV = (records: DailyRecord[]): string => {
  const headers = ['日期', '步数', '收益', '体重(kg)'];
  const rows = records.map(r => [r.date, r.steps, r.reward, r.weight || '']);
  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
};

export const exportToJSON = (data: AppData): string => {
  return JSON.stringify(data, null, 2);
};

export const importFromJSON = (json: string): AppData | null => {
  try {
    const parsed = JSON.parse(json);
    if (parsed.dailyRecords && Array.isArray(parsed.dailyRecords)) {
      return {
        dailyRecords: parsed.dailyRecords,
        settings: { ...defaultSettings, ...parsed.settings },
      };
    }
  } catch (error) {
    console.error('Failed to parse JSON:', error);
  }
  return null;
};
