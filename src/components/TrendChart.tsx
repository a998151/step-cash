import React from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
  ComposedChart,
  Bar,
} from 'recharts';
import { DailyRecord } from '../types';
import { format, subDays } from 'date-fns';

interface TrendChartProps {
  records: DailyRecord[];
  days?: number;
  type?: 'steps' | 'reward' | 'both';
  className?: string;
  height?: number;
}

export const TrendChart: React.FC<TrendChartProps> = ({
  records,
  days = 7,
  type = 'steps',
  className = '',
  height = 200,
}) => {
  const data = React.useMemo(() => {
    const today = new Date();
    const result = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(today, i);
      const dateStr = format(date, 'yyyy-MM-dd');
      const record = records.find(r => r.date === dateStr);

      result.push({
        date: dateStr,
        displayDate: format(date, 'MM/dd'),
        steps: record?.steps || 0,
        reward: record?.reward || 0,
      });
    }

    return result;
  }, [records, days]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white rounded-xl p-3 shadow-lg border border-[#e8e8ed] text-sm">
          <p className="font-medium text-[#1d1d1f] mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-[#6e6e73]">
              <span style={{ color: entry.color }}>●</span>{' '}
              {entry.name === 'steps' ? '步数' : '收益'}: {entry.value.toLocaleString()}
              {entry.name === 'reward' ? '元' : '步'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (type === 'both') {
    return (
      <div className={className}>
        <ResponsiveContainer width="100%" height={height}>
          <ComposedChart data={data}>
            <defs>
              <linearGradient id="colorSteps" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ff6b35" stopOpacity={0.2}/>
                <stop offset="95%" stopColor="#ff6b35" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f7" />
            <XAxis
              dataKey="displayDate"
              stroke="#a1a1a6"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              yAxisId="steps"
              stroke="#a1a1a6"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              orientation="left"
            />
            <YAxis
              yAxisId="reward"
              stroke="#a1a1a6"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              orientation="right"
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              yAxisId="steps"
              type="monotone"
              dataKey="steps"
              name="steps"
              stroke="#ff6b35"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSteps)"
            />
            <Bar
              yAxisId="reward"
              dataKey="reward"
              name="reward"
              fill="#ff6b35"
              radius={[4, 4, 0, 0]}
              barSize={16}
              opacity={0.3}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className={className}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id={type === 'steps' ? 'colorSteps2' : 'colorReward'} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={type === 'steps' ? '#ff6b35' : '#af52de'} stopOpacity={0.2}/>
              <stop offset="95%" stopColor={type === 'steps' ? '#ff6b35' : '#af52de'} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f7" />
          <XAxis
            dataKey="displayDate"
            stroke="#a1a1a6"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#a1a1a6"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey={type}
            name={type}
            stroke={type === 'steps' ? '#ff6b35' : '#af52de'}
            strokeWidth={2}
            fillOpacity={1}
            fill={`url(#${type === 'steps' ? 'colorSteps2' : 'colorReward'})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default TrendChart;
