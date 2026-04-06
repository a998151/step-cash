import { RewardLevel, RewardCalculation } from './types';

export function calculateReward(
  steps: number,
  basicThreshold: number = 7000,
  premiumThreshold: number = 10000,
  basicReward: number = 20,
  premiumReward: number = 50
): RewardCalculation {
  if (steps >= premiumThreshold) {
    return {
      reward: premiumReward,
      achieved: true,
      level: 'premium',
    };
  } else if (steps >= basicThreshold) {
    return {
      reward: basicReward,
      achieved: true,
      level: 'basic',
    };
  } else {
    return {
      reward: 0,
      achieved: false,
      level: 'none',
    };
  }
}

// BMI 计算
export function calculateBMI(weight: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return weight / (heightM * heightM);
}

// BMI 分类
export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return '偏瘦';
  if (bmi < 24) return '正常';
  if (bmi < 28) return '偏胖';
  return '肥胖';
}
