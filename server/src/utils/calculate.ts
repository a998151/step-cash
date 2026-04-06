import { RewardLevel, UserSettings, MonthlyStats, WeightStats } from '../types/index.js';

export function calculateReward(
  steps: number, 
  settings: Pick<UserSettings, 'basicThreshold' | 'premiumThreshold' | 'basicReward' | 'premiumReward'>
): { reward: number; level: RewardLevel } {
  if (steps >= settings.premiumThreshold) {
    return { reward: settings.premiumReward, level: 'premium' };
  } else if (steps >= settings.basicThreshold) {
    return { reward: settings.basicReward, level: 'basic' };
  }
  return { reward: 0, level: 'none' };
}

export function calculateMonthlyStats(
  records: Array<{ steps: number; reward: number; level: string; date: string; achieved: boolean }>,
  monthStr: string
): MonthlyStats {
  const monthRecords = records.filter(r => r.date.startsWith(monthStr));
  const sortedRecords = [...monthRecords].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  let totalReward = 0;
  let totalSteps = 0;
  let premiumDays = 0;
  let basicDays = 0;

  sortedRecords.forEach(record => {
    totalReward += record.reward;
    totalSteps += record.steps;
    if (record.level === 'premium') premiumDays++;
    if (record.level === 'basic') basicDays++;
  });

  // Calculate consecutive days from today backwards
  let consecutiveDays = 0;
  const today = new Date().toISOString().split('T')[0];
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
}

export function calculateWeightStats(
  records: Array<{ weight?: number; date: string }>
): WeightStats {
  const recordsWithWeight = records.filter(r => r.weight !== undefined && r.weight !== null);
  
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
}

export function calculateBMI(weight: number, heightCm: number): number {
  return Number((weight / ((heightCm / 100) ** 2)).toFixed(1));
}
