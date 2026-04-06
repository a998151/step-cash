import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import { DailyRecord, Settings } from '../types';
import { format, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface WeightChartProps {
  records: DailyRecord[];
  days?: number;
  settings: Settings;
  height?: number;
}

interface ChartData {
  date: string;
  fullDate: string;
  weight?: number;
  label: string;
}

export const WeightChart: React.FC<WeightChartProps> = ({
  records,
  days = 30,
  settings,
  height = 200,
}) => {
  const data = useMemo<ChartData[]>(() => {
    const endDate = new Date();

    const dateRange: ChartData[] = [];
    for (let i = 0; i < days; i++) {
      const date = subDays(endDate, days - 1 - i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const record = records.find(r => r.date === dateStr && r.weight !== undefined);

      dateRange.push({
        date: dateStr,
        fullDate: format(date, 'MM/dd', { locale: zhCN }),
        weight: record?.weight,
        label: format(date, 'MM/dd'),
      });
    }

    return dateRange;
  }, [records, days]);

  const stats = useMemo(() => {
    const weights = data.filter(d => d.weight !== undefined).map(d => d.weight!);
    if (weights.length === 0) return null;

    return {
      min: Math.min(...weights),
      max: Math.max(...weights),
      avg: weights.reduce((a, b) => a + b, 0) / weights.length,
    };
  }, [data]);

  const hasData = data.some(d => d.weight !== undefined);

  if (!hasData) {
    return (
      <div className="flex flex-col items-center justify-center py-8 text-[#a1a1a6]">
        <div className="w-16 h-16 rounded-2xl bg-[#f5f5f7] flex items-center justify-center mb-3">
          <span className="text-2xl">📊</span>
        </div>
        <p className="text-sm">暂无体重数据</p>
        <p className="text-xs mt-1 text-[#6e6e73]">开始记录你的体重变化吧</p>
      </div>
    );
  }

  return (
    <div>
      {/* Stats Summary */}
      {stats && (
        <div className="flex justify-between mb-4 px-1">
          <div className="text-center">
            <p className="text-[#a1a1a6] text-xs">最低</p>
            <p className="text-[#34c759] font-semibold">{stats.min.toFixed(1)}</p>
          </div>
          <div className="text-center">
            <p className="text-[#a1a1a6] text-xs">平均</p>
            <p className="text-[#007aff] font-semibold">{stats.avg.toFixed(1)}</p>
          </div>
          <div className="text-center">
            <p className="text-[#a1a1a6] text-xs">最高</p>
            <p className="text-[#ff6b35] font-semibold">{stats.max.toFixed(1)}</p>
          </div>
        </div>
      )}

      {/* Chart */}
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#007aff" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#007aff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f7" vertical={false} />
          <XAxis
            dataKey="fullDate"
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#a1a1a6', fontSize: 10 }}
            interval="preserveStartEnd"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: '#a1a1a6', fontSize: 10 }}
            domain={['dataMin - 2', 'dataMax + 2']}
          />
          <Tooltip
            content={({ active, payload, label }) => {
              if (active && payload && payload.length && payload[0].value !== undefined) {
                return (
                  <div className="bg-white rounded-xl p-3 shadow-lg border border-[#e8e8ed]">
                    <p className="text-[#6e6e73] text-xs mb-1">{label}</p>
                    <p className="text-[#007aff] font-bold text-lg">
                      {Number(payload[0].value).toFixed(1)} kg
                    </p>
                  </div>
                );
              }
              return null;
            }}
          />
          {settings.targetWeight && (
            <ReferenceLine
              y={settings.targetWeight}
              stroke="#34c759"
              strokeDasharray="5 5"
              strokeWidth={2}
              label={{
                value: '目标',
                fill: '#34c759',
                fontSize: 10,
                position: 'right',
              }}
            />
          )}
          <Area
            type="monotone"
            dataKey="weight"
            stroke="#007aff"
            strokeWidth={2}
            fill="url(#weightGradient)"
            connectNulls
            dot={{ fill: '#007aff', strokeWidth: 0, r: 3 }}
            activeDot={{ r: 5, fill: '#007aff', stroke: '#fff', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default WeightChart;
