import React, { useMemo, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Footprints, ChevronRight, Plus, Scale, TrendingDown, TrendingUp } from 'lucide-react';
import { StepInput, TrendChart, WeeklyCalendar, MonthlyStatsCard, WeightInput, WeightChart } from '../components';
import { AppData } from '../types';
import { getMonthString, calculateMonthlyStats, calculateWeightStats, calculateBMI } from '../utils';
import { recordsApi } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import { format, isSameDay, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import clsx from 'clsx';

interface DashboardProps {
  data: AppData;
  onUpdate: (data: AppData) => void;
  onNavigate: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ data, onUpdate, onNavigate }) => {
  const { user } = useAuth();
  const currentMonth = getMonthString();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showStepInput, setShowStepInput] = useState(false);
  const [showWeightInput, setShowWeightInput] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const stats = useMemo(() => calculateMonthlyStats(data.dailyRecords, currentMonth), [data.dailyRecords, currentMonth]);
  const weightStats = useMemo(() => calculateWeightStats(data.dailyRecords), [data.dailyRecords]);

  const selectedDateRecord = useMemo(() => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    return data.dailyRecords.find(r => r.date === dateStr);
  }, [data.dailyRecords, selectedDate]);

  const previousDateRecord = useMemo(() => {
    const prevDate = subDays(selectedDate, 1);
    const dateStr = format(prevDate, 'yyyy-MM-dd');
    return data.dailyRecords.find(r => r.date === dateStr);
  }, [data.dailyRecords, selectedDate]);

  const isTodaySelected = isSameDay(selectedDate, new Date());

  const refreshData = useCallback(async () => {
    try {
      const { records } = await recordsApi.getAll();
      onUpdate({
        ...data,
        dailyRecords: records,
      });
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  }, [data, onUpdate]);

  const handleSaveSteps = async (steps: number) => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    setIsSaving(true);
    
    try {
      await recordsApi.saveSteps(dateStr, steps);
      await refreshData();
      setShowStepInput(false);
    } catch (error) {
      console.error('Failed to save steps:', error);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveWeight = async (weight: number) => {
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    setIsSaving(true);
    
    try {
      await recordsApi.saveWeight(dateStr, weight);
      await refreshData();
      setShowWeightInput(false);
    } catch (error) {
      console.error('Failed to save weight:', error);
      alert('保存失败，请重试');
    } finally {
      setIsSaving(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'premium':
        return 'text-[#ff6b35]';
      case 'basic':
        return 'text-[#34c759]';
      default:
        return 'text-[#a1a1a6]';
    }
  };

  const bmi = data.settings.height && selectedDateRecord?.weight
    ? calculateBMI(selectedDateRecord.weight, data.settings.height)
    : null;

  return (
    <motion.div
      className="space-y-5 pb-24"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <motion.h1 
            className="text-3xl font-bold text-[#1d1d1f]"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {user?.nickname || user?.username || '你好'}！
          </motion.h1>
          <motion.p 
            className="text-[#6e6e73] text-sm mt-1"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            今天也要坚持运动哦 💪
          </motion.p>
        </div>
        <motion.div
          className="w-12 h-12 rounded-2xl bg-[#ff6b35] flex items-center justify-center text-2xl shadow-lg shadow-[#ff6b35]/30"
          whileHover={{ scale: 1.05, rotate: 5 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, type: 'spring' }}
        >
          👟
        </motion.div>
      </div>

      {/* Weight Stats Card */}
      {weightStats.currentWeight && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={clsx(
                  'w-14 h-14 rounded-2xl flex items-center justify-center',
                  weightStats.weightChange < 0 ? 'bg-[#f0fff4] text-[#34c759]' : 
                  weightStats.weightChange > 0 ? 'bg-[#fff5f2] text-[#ff6b35]' : 'bg-[#f5f5f7] text-[#007aff]'
                )}>
                  <Scale className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-[#6e6e73] text-sm">当前体重</p>
                  <p className={clsx(
                    'text-3xl font-bold',
                    weightStats.weightChange < 0 ? 'text-[#34c759]' : 
                    weightStats.weightChange > 0 ? 'text-[#ff6b35]' : 'text-[#007aff]'
                  )}>
                    {weightStats.currentWeight.toFixed(1)}
                    <span className="text-lg ml-1 font-medium text-[#6e6e73]">kg</span>
                  </p>
                </div>
              </div>
              <div className="text-right">
                {weightStats.weightChange !== 0 && (
                  <div className={clsx(
                    'flex items-center gap-1 justify-end font-medium',
                    weightStats.weightChange < 0 ? 'text-[#34c759]' : 'text-[#ff6b35]'
                  )}>
                    {weightStats.weightChange < 0 ? <TrendingDown className="w-4 h-4" /> : <TrendingUp className="w-4 h-4" />}
                    <span>{Math.abs(weightStats.weightChange).toFixed(1)} kg</span>
                  </div>
                )}
                <p className="text-[#a1a1a6] text-xs mt-0.5">较上次</p>
                {data.settings.targetWeight && (
                  <p className="text-[#a1a1a6] text-xs mt-1">
                    目标 {data.settings.targetWeight} kg
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Monthly Stats Card - Top Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <MonthlyStatsCard stats={stats} />
      </motion.div>

      {/* Weekly Calendar - Date Selector with Steps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <div className="card-elevated p-5">
          <WeeklyCalendar
            records={data.dailyRecords}
            selectedDate={selectedDate}
            onSelectDate={(date) => {
              setSelectedDate(date);
              setShowStepInput(false);
              setShowWeightInput(false);
            }}
          />
        </div>
      </motion.div>

      {/* Selected Day Detail Card - Steps & Weight */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-[#1d1d1f]">
                {isTodaySelected ? '今天' : format(selectedDate, 'MM月dd日', { locale: zhCN })}
                {isTodaySelected && <span className="ml-2 text-xs px-2 py-0.5 bg-[#ff6b35]/10 text-[#ff6b35] rounded-full">今日</span>}
              </h3>
              <p className="text-[#6e6e73] text-sm">
                {format(selectedDate, 'EEEE', { locale: zhCN })}
              </p>
            </div>
            <div className="flex gap-2">
              <motion.button
                onClick={() => {
                  setShowWeightInput(!showWeightInput);
                  setShowStepInput(false);
                }}
                className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center transition-colors',
                  showWeightInput 
                    ? 'bg-[#007aff] text-white' 
                    : 'bg-[#f5f5f7] text-[#6e6e73] hover:bg-[#e8e8ed]'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="记录体重"
              >
                <Scale className="w-5 h-5" />
              </motion.button>
              <motion.button
                onClick={() => {
                  setShowStepInput(!showStepInput);
                  setShowWeightInput(false);
                }}
                className={clsx(
                  'w-10 h-10 rounded-xl flex items-center justify-center transition-colors',
                  showStepInput 
                    ? 'bg-[#ff6b35] text-white' 
                    : 'bg-[#f5f5f7] text-[#6e6e73] hover:bg-[#e8e8ed]'
                )}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                title="记录步数"
              >
                <Plus className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {isSaving ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex items-center justify-center py-8"
              >
                <div className="w-8 h-8 border-2 border-[#f5f5f7] border-t-[#ff6b35] rounded-full animate-spin" />
              </motion.div>
            ) : showStepInput ? (
              <motion.div
                key="stepInput"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <StepInput
                  initialSteps={selectedDateRecord?.steps || 0}
                  settings={data.settings}
                  onSave={handleSaveSteps}
                  existingRecord={!!selectedDateRecord && selectedDateRecord.steps > 0}
                />
              </motion.div>
            ) : showWeightInput ? (
              <motion.div
                key="weightInput"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <WeightInput
                  initialWeight={selectedDateRecord?.weight}
                  previousWeight={previousDateRecord?.weight}
                  settings={data.settings}
                  onSave={handleSaveWeight}
                  existingRecord={!!selectedDateRecord?.weight}
                />
              </motion.div>
            ) : (
              <motion.div
                key="display"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Steps & Weight Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {/* Steps Card */}
                  <div className="p-4 rounded-2xl bg-[#f5f5f7]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-[#fff5f2] flex items-center justify-center">
                        <Footprints className="w-4 h-4 text-[#ff6b35]" />
                      </div>
                      <span className="text-[#6e6e73] text-sm">步数</span>
                    </div>
                    {selectedDateRecord?.steps ? (
                      <div>
                        <p className={clsx('text-2xl font-bold', getLevelColor(selectedDateRecord.level))}>
                          {selectedDateRecord.steps.toLocaleString()}
                        </p>
                        <p className="text-[#a1a1a6] text-xs mt-0.5">
                          {selectedDateRecord.reward > 0 ? `¥${selectedDateRecord.reward}` : '未达标'}
                        </p>
                      </div>
                    ) : (
                      <p className="text-[#a1a1a6] text-sm">未记录</p>
                    )}
                  </div>

                  {/* Weight Card */}
                  <div className="p-4 rounded-2xl bg-[#f5f5f7]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 rounded-lg bg-[#f0f7ff] flex items-center justify-center">
                        <Scale className="w-4 h-4 text-[#007aff]" />
                      </div>
                      <span className="text-[#6e6e73] text-sm">体重</span>
                    </div>
                    {selectedDateRecord?.weight ? (
                      <div>
                        <p className="text-2xl font-bold text-[#007aff]">
                          {selectedDateRecord.weight.toFixed(1)}
                          <span className="text-sm ml-1 font-medium text-[#6e6e73]">kg</span>
                        </p>
                        {bmi && (
                          <p className="text-[#a1a1a6] text-xs mt-0.5">
                            BMI {bmi}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[#a1a1a6] text-sm">未记录</p>
                    )}
                  </div>
                </div>

                {/* Combined Progress */}
                {selectedDateRecord && (selectedDateRecord.steps > 0 || selectedDateRecord.weight) && (
                  <div className="pt-3 border-t border-[#e8e8ed]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#6e6e73] text-sm">当日完成度</span>
                      <span className="text-[#1d1d1f] text-sm font-medium">
                        {selectedDateRecord.steps > 0 ? '✓ 步数' : ''}
                        {selectedDateRecord.steps > 0 && selectedDateRecord.weight ? ' · ' : ''}
                        {selectedDateRecord.weight ? '✓ 体重' : ''}
                      </span>
                    </div>
                  </div>
                )}

                {!selectedDateRecord && (
                  <div className="text-center py-6">
                    <p className="text-[#6e6e73]">暂无记录</p>
                    <p className="text-[#a1a1a6] text-sm mt-1">点击上方按钮添加数据</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Weight Trend Chart */}
      {weightStats.daysWithWeight > 1 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <div className="card-elevated p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-[#1d1d1f]">体重变化趋势</h3>
              <div className="flex items-center gap-2">
                {weightStats.minWeight && (
                  <span className="text-[#6e6e73] text-xs bg-[#f5f5f7] px-2 py-1 rounded-full">
                    最低 {weightStats.minWeight.toFixed(1)} kg
                  </span>
                )}
              </div>
            </div>
            <WeightChart 
              records={data.dailyRecords} 
              days={30} 
              settings={data.settings}
              height={160} 
            />
          </div>
        </motion.div>
      )}

      {/* 7-Day Steps Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#1d1d1f]">近7天步数趋势</h3>
            <motion.button
              onClick={() => onNavigate('statistics')}
              className="text-[#6e6e73] text-sm flex items-center gap-1 hover:text-[#ff6b35] transition-colors"
              whileHover={{ x: 3 }}
            >
              查看全部 <ChevronRight className="w-4 h-4" />
            </motion.button>
          </div>
          <TrendChart records={data.dailyRecords} days={7} type="both" height={160} />
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
