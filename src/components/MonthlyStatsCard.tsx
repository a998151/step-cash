import React from 'react';
import { motion } from 'framer-motion';
import { Footprints, Coins, Flame, Calendar, Award } from 'lucide-react';
import { AnimatedNumber } from './AnimatedNumber';
import { MonthlyStats, Settings } from '../types';
import clsx from 'clsx';

interface MonthlyStatsCardProps {
  stats: MonthlyStats;
}

export const MonthlyStatsCard: React.FC<MonthlyStatsCardProps> = ({
  stats,
}) => {
  const completionRate = stats.totalDays > 0 
    ? Math.round(((stats.premiumDays + stats.basicDays) / stats.totalDays) * 100) 
    : 0;

  const statItems = [
    {
      icon: Coins,
      label: '本月收益',
      value: stats.totalReward,
      prefix: '¥',
      color: 'text-[#ff6b35]',
      bgColor: 'bg-[#fff5f2]',
    },
    {
      icon: Footprints,
      label: '总步数',
      value: stats.totalSteps,
      suffix: '步',
      color: 'text-[#ff6b35]',
      bgColor: 'bg-[#fff5f2]',
    },
    {
      icon: Flame,
      label: '连续达标',
      value: stats.consecutiveDays,
      suffix: '天',
      color: 'text-[#ff9500]',
      bgColor: 'bg-[#fff9f0]',
    },
    {
      icon: Award,
      label: '高级达标',
      value: stats.premiumDays,
      suffix: '天',
      color: 'text-[#af52de]',
      bgColor: 'bg-[#faf5ff]',
    },
  ];

  return (
    <div className="card-elevated p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#ff6b35]/10 to-transparent rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      
      {/* Header */}
      <div className="flex items-center justify-between mb-5 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-[#6e6e73]" />
            <span className="text-[#6e6e73] text-sm">{stats.currentMonth} 月度统计</span>
          </div>
          <h2 className="text-2xl font-bold text-[#1d1d1f]">
            累计收益 <span className="text-[#ff6b35]">¥{stats.totalReward}</span>
          </h2>
        </div>
        <motion.div
          className={clsx(
            'px-3 py-1.5 rounded-full text-sm font-semibold',
            completionRate >= 70 
              ? 'bg-[#f0fff4] text-[#34c759]' 
              : completionRate >= 40 
              ? 'bg-[#fff9f0] text-[#ff9500]'
              : 'bg-[#f5f5f7] text-[#6e6e73]'
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          {completionRate}% 完成率
        </motion.div>
      </div>

      {/* Progress bar */}
      <div className="mb-5 relative z-10">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-[#6e6e73]">本月目标完成度</span>
          <span className="text-[#1d1d1f] font-medium">{stats.premiumDays + stats.basicDays} / {stats.totalDays} 天</span>
        </div>
        <div className="h-2.5 bg-[#f5f5f7] rounded-full overflow-hidden">
          <motion.div
            className="h-full progress-accent rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${completionRate}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 relative z-10">
        {statItems.map((item, index) => (
          <motion.div
            key={item.label}
            className="flex items-center gap-3 p-3 rounded-2xl bg-[#f5f5f7]"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', item.bgColor)}>
              <item.icon className={clsx('w-5 h-5', item.color)} />
            </div>
            <div>
              <p className="text-[#6e6e73] text-xs">{item.label}</p>
              <p className={clsx('text-lg font-bold', item.color)}>
                <AnimatedNumber
                  value={item.value}
                  prefix={item.prefix}
                  suffix={item.suffix}
                />
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Achievement badges */}
      {(stats.premiumDays > 0 || stats.basicDays > 0) && (
        <motion.div
          className="mt-4 pt-4 border-t border-[#e8e8ed] flex gap-2 flex-wrap"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {stats.premiumDays >= 7 && (
            <span className="px-3 py-1 rounded-full bg-[#fff5f2] text-[#ff6b35] text-xs font-medium">
              🔥 周达人
            </span>
          )}
          {stats.premiumDays >= 15 && (
            <span className="px-3 py-1 rounded-full bg-[#faf5ff] text-[#af52de] text-xs font-medium">
              ⭐ 半月精英
            </span>
          )}
          {stats.consecutiveDays >= 7 && (
            <span className="px-3 py-1 rounded-full bg-[#f0fff4] text-[#34c759] text-xs font-medium">
              🎯 连续打卡
            </span>
          )}
          {completionRate >= 80 && (
            <span className="px-3 py-1 rounded-full bg-[#e8f4fd] text-[#007aff] text-xs font-medium">
              💪 高完成率
            </span>
          )}
        </motion.div>
      )}
    </div>
  );
};

export default MonthlyStatsCard;
