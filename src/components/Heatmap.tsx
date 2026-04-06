import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { DailyRecord } from '../types';
import { getDaysInMonth } from '../utils';
import clsx from 'clsx';

interface HeatmapProps {
  records: DailyRecord[];
  year: number;
  month: number;
  onDayClick?: (date: string) => void;
  className?: string;
}

const getLevelColor = (steps: number): string => {
  if (steps >= 10000) return 'bg-red-500';
  if (steps >= 7000) return 'bg-orange-400';
  if (steps >= 3000) return 'bg-green-400';
  if (steps > 0) return 'bg-gray-300';
  return 'bg-gray-200/50';
};

const getLevelLabel = (steps: number): string => {
  if (steps >= 10000) return '高收益日 (≥10000步)';
  if (steps >= 7000) return '基础达标日 (7000-9999步)';
  if (steps >= 3000) return '活跃日 (3000-6999步)';
  if (steps > 0) return '低活跃日 (<3000步)';
  return '无记录';
};

export const Heatmap: React.FC<HeatmapProps> = ({
  records,
  year,
  month,
  onDayClick,
  className = '',
}) => {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDayOfMonth = new Date(year, month - 1, 1).getDay();

  const days = useMemo(() => {
    const result: Array<{
      day: number;
      date: string;
      record?: DailyRecord;
    } | null> = [];

    // Fill empty cells for days before the 1st
    for (let i = 0; i < firstDayOfMonth; i++) {
      result.push(null);
    }

    // Fill actual days
    for (let day = 1; day <= daysInMonth; day++) {
      const date = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const record = records.find(r => r.date === date);
      result.push({ day, date, record });
    }

    return result;
  }, [records, year, month, daysInMonth, firstDayOfMonth]);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className={className}>
      {/* Week day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekDays.map(day => (
          <div key={day} className="text-center text-white/60 text-xs font-medium py-1">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((dayInfo, index) => (
          <motion.div
            key={index}
            className={clsx(
              'aspect-square rounded-lg relative',
              dayInfo ? 'cursor-pointer' : ''
            )}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.01 }}
            whileHover={dayInfo ? { scale: 1.15, zIndex: 10 } : {}}
            whileTap={dayInfo ? { scale: 0.95 } : {}}
            onClick={() => dayInfo && onDayClick?.(dayInfo.date)}
          >
            {dayInfo ? (
              <>
                {/* Day cell */}
                <div
                  className={clsx(
                    'absolute inset-1 rounded-md transition-colors duration-200',
                    getLevelColor(dayInfo.record?.steps || 0),
                    dayInfo.record ? 'shadow-sm' : ''
                  )}
                />

                {/* Day number */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className={clsx(
                    'text-xs font-medium z-10',
                    dayInfo.record?.steps && dayInfo.record.steps >= 7000
                      ? 'text-white'
                      : 'text-gray-600'
                  )}>
                    {dayInfo.day}
                  </span>
                </div>

                {/* Tooltip on hover */}
                {dayInfo.record && (
                  <motion.div
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 rounded-xl glass-dark text-white text-xs whitespace-nowrap z-50 pointer-events-none"
                    initial={{ opacity: 0, y: 5 }}
                    whileHover={{ opacity: 1, y: 0 }}
                  >
                    <div className="font-medium">{dayInfo.record.date}</div>
                    <div>步数: {dayInfo.record.steps.toLocaleString()}</div>
                    <div>收益: ¥{dayInfo.record.reward}</div>
                  </motion.div>
                )}
              </>
            ) : (
              <div className="w-full h-full" />
            )}
          </motion.div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs text-white/70">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-red-500" />
          <span>≥10000步</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-orange-400" />
          <span>7000-9999步</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-green-400" />
          <span>3000-6999步</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-gray-300" />
          <span>&lt;3000步</span>
        </div>
      </div>
    </div>
  );
};

export default Heatmap;
