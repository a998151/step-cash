import React from 'react';
import { motion } from 'framer-motion';
import { format, startOfWeek, addDays, isSameDay, isToday } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import clsx from 'clsx';
import { DailyRecord } from '../types';

interface WeeklyCalendarProps {
  records: DailyRecord[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
}

const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  records,
  selectedDate,
  onSelectDate,
}) => {
  // Get current week (starting from Sunday)
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 0 });
  const weekDaysList = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getRecordForDate = (date: Date): DailyRecord | undefined => {
    const dateStr = format(date, 'yyyy-MM-dd');
    return records.find(r => r.date === dateStr);
  };

  const formatSteps = (steps: number): string => {
    if (steps >= 10000) return `${(steps / 10000).toFixed(1)}w`;
    if (steps >= 1000) return `${(steps / 1000).toFixed(1)}k`;
    return steps.toString();
  };

  return (
    <div className="w-full">
      {/* Week Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-[#1d1d1f]">本周步数</h3>
        <span className="text-[#6e6e73] text-sm">
          {format(weekStart, 'MM/dd', { locale: zhCN })} - {format(addDays(weekStart, 6), 'MM/dd', { locale: zhCN })}
        </span>
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-2">
        {weekDaysList.map((date, index) => {
          const record = getRecordForDate(date);
          const isSelected = isSameDay(date, selectedDate);
          const isTodayDate = isToday(date);
          const hasRecord = !!record && record.steps > 0;

          return (
            <motion.button
              key={date.toISOString()}
              onClick={() => onSelectDate(date)}
              className={clsx(
                'flex flex-col items-center p-2.5 rounded-2xl transition-all duration-300',
                isSelected
                  ? 'bg-[#1d1d1f] text-white shadow-lg'
                  : 'bg-[#f5f5f7] text-[#1d1d1f] hover:bg-[#e8e8ed]'
              )}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Day of week */}
              <span
                className={clsx(
                  'text-xs font-medium mb-1',
                  isSelected ? 'text-white/70' : 'text-[#6e6e73]'
                )}
              >
                {weekDays[index]}
              </span>

              {/* Date number */}
              <span
                className={clsx(
                  'text-lg font-bold mb-1.5',
                  isTodayDate && !isSelected && 'text-[#ff6b35]'
                )}
              >
                {format(date, 'd')}
              </span>

              {/* Steps indicator */}
              <div
                className={clsx(
                  'w-full h-1 rounded-full mb-1',
                  isSelected ? 'bg-white/20' : 'bg-[#e8e8ed]'
                )}
              >
                {hasRecord && (
                  <motion.div
                    className={clsx(
                      'h-full rounded-full',
                      isSelected
                        ? record.level === 'premium'
                          ? 'bg-[#ff6b35]'
                          : record.level === 'basic'
                          ? 'bg-[#34c759]'
                          : 'bg-white/50'
                        : record.level === 'premium'
                        ? 'bg-[#ff6b35]'
                        : record.level === 'basic'
                        ? 'bg-[#34c759]'
                        : 'bg-[#a1a1a6]'
                    )}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((record.steps / 10000) * 100, 100)}%` }}
                    transition={{ duration: 0.5, delay: index * 0.05 + 0.2 }}
                  />
                )}
              </div>

              {/* Steps count */}
              <span
                className={clsx(
                  'text-xs font-medium',
                  isSelected
                    ? hasRecord
                      ? 'text-white/90'
                      : 'text-white/40'
                    : hasRecord
                    ? 'text-[#1d1d1f]'
                    : 'text-[#a1a1a6]'
                )}
              >
                {hasRecord ? formatSteps(record.steps) : '-'}
              </span>

              {/* Today indicator dot */}
              {isTodayDate && !isSelected && (
                <motion.div
                  className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#ff6b35] rounded-full"
                  layoutId="todayIndicator"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyCalendar;
