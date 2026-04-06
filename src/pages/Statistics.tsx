import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Download, X, Save, Image as ImageIcon } from 'lucide-react';
import { TrendChart, PosterGenerator } from '../components';
import { AppData, DailyRecord } from '../types';
import { calculateMonthlyStats, exportToCSV, getMonthString, calculateReward } from '../utils';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import clsx from 'clsx';

interface StatisticsProps {
  data: AppData;
  onUpdateRecord: (date: string, steps: number, weight?: number) => void;
  settings: AppData['settings'];
}

export const Statistics: React.FC<StatisticsProps> = ({ data, onUpdateRecord, settings }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [editingDate, setEditingDate] = useState<string | null>(null);
  const [editSteps, setEditSteps] = useState('');
  const [editWeight, setEditWeight] = useState('');
  const [showPosterGenerator, setShowPosterGenerator] = useState(false);

  const monthStr = getMonthString(currentMonth);
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth() + 1;

  const stats = useMemo(() =>
    calculateMonthlyStats(data.dailyRecords, monthStr),
    [data.dailyRecords, monthStr]
  );

  const monthRecords = useMemo(() =>
    data.dailyRecords.filter(r => r.date.startsWith(monthStr)),
    [data.dailyRecords, monthStr]
  );

  const handlePrevMonth = () => setCurrentMonth(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentMonth(prev => addMonths(prev, 1));

  const handleExport = () => {
    const csv = exportToCSV(data.dailyRecords);
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `stepcash_records_${monthStr}.csv`;
    link.click();
  };

  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });
    
    // 获取当月第一天是星期几 (0=周日, 1=周一, ...)
    const firstDayOfWeek = getDay(start);
    
    // 创建日历数组，前面填充空白
    const result: Array<{ date: string; record?: DailyRecord; isEmpty: boolean }> = [];
    
    // 填充月初之前的空白（从周日开始）
    for (let i = 0; i < firstDayOfWeek; i++) {
      result.push({ date: '', isEmpty: true });
    }
    
    // 填充实际日期
    days.forEach(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      result.push({
        date: dateStr,
        record: data.dailyRecords.find(r => r.date === dateStr),
        isEmpty: false,
      });
    });
    
    return result;
  }, [currentMonth, data.dailyRecords]);

  const handleDayClick = (date: string, record?: DailyRecord) => {
    setEditingDate(date);
    setEditSteps(record?.steps?.toString() || '');
    setEditWeight(record?.weight?.toString() || '');
  };

  const handleSaveEdit = () => {
    if (editingDate) {
      const steps = parseInt(editSteps) || 0;
      const weight = editWeight ? parseFloat(editWeight) : undefined;
      onUpdateRecord(editingDate, steps, weight);
      setEditingDate(null);
    }
  };

  const handleCloseEdit = () => {
    setEditingDate(null);
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'premium':
        return 'bg-[#ff6b35]';
      case 'basic':
        return 'bg-[#34c759]';
      default:
        return 'bg-[#e8e8ed]';
    }
  };

  return (
    <motion.div
      className="space-y-6 pb-24"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#1d1d1f]">统计</h2>
          <p className="text-[#6e6e73] text-sm">查看您的运动数据</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            onClick={() => setShowPosterGenerator(true)}
            className="p-3 rounded-2xl bg-[#f5f5f7] text-[#6e6e73] hover:text-[#ff6b35] hover:bg-[#fff5f2] transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="生成海报"
          >
            <ImageIcon className="w-5 h-5" />
          </motion.button>
          <motion.button
            onClick={handleExport}
            className="p-3 rounded-2xl bg-[#f5f5f7] text-[#6e6e73] hover:text-[#ff6b35] hover:bg-[#fff5f2] transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="导出数据"
          >
            <Download className="w-5 h-5" />
          </motion.button>
        </div>
      </div>

      {/* Month Navigation */}
      <div className="flex items-center justify-between p-2 bg-[#f5f5f7] rounded-2xl">
        <motion.button
          onClick={handlePrevMonth}
          className="p-2 rounded-xl hover:bg-white transition-colors"
          whileTap={{ scale: 0.9 }}
        >
          <ChevronLeft className="w-5 h-5 text-[#1d1d1f]" />
        </motion.button>
        <span className="text-[#1d1d1f] font-semibold">
          {year}年{month}月
        </span>
        <motion.button
          onClick={handleNextMonth}
          className="p-2 rounded-xl hover:bg-white transition-colors"
          whileTap={{ scale: 0.9 }}
        >
          <ChevronRight className="w-5 h-5 text-[#1d1d1f]" />
        </motion.button>
      </div>

      {/* Monthly Overview */}
      <div className="grid grid-cols-2 gap-3">
        <motion.div
          className="card-elevated p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <p className="text-[#6e6e73] text-sm mb-1">本月收益</p>
          <p className="text-2xl font-bold text-[#ff6b35]">¥{stats.totalReward}</p>
        </motion.div>
        <motion.div
          className="card-elevated p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <p className="text-[#6e6e73] text-sm mb-1">总步数</p>
          <p className="text-2xl font-bold text-[#1d1d1f]">{stats.totalSteps.toLocaleString()}</p>
        </motion.div>
        <motion.div
          className="card-elevated p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <p className="text-[#6e6e73] text-sm mb-1">达标天数</p>
          <p className="text-2xl font-bold text-[#34c759]">{stats.premiumDays + stats.basicDays}</p>
        </motion.div>
        <motion.div
          className="card-elevated p-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <p className="text-[#6e6e73] text-sm mb-1">高级达标</p>
          <p className="text-2xl font-bold text-[#af52de]">{stats.premiumDays}</p>
        </motion.div>
      </div>

      {/* Monthly Calendar */}
      <div className="card-elevated p-5">
        <h3 className="text-lg font-bold text-[#1d1d1f] mb-4">本月日历</h3>
        <div className="grid grid-cols-7 gap-2">
          {['日', '一', '二', '三', '四', '五', '六'].map(day => (
            <div key={day} className="text-center text-[#a1a1a6] text-sm py-2">
              {day}
            </div>
          ))}
          {calendarDays.map(({ date, record, isEmpty }, index) => (
            <motion.div
              key={isEmpty ? `empty-${index}` : date}
              className={clsx(
                'aspect-square rounded-xl flex flex-col items-center justify-center text-sm',
                isEmpty 
                  ? 'invisible' 
                  : record?.steps
                    ? getLevelColor(record.level)
                    : 'bg-[#f5f5f7] cursor-pointer hover:bg-[#e8e8ed]'
              )}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: isEmpty ? 0 : 1, scale: isEmpty ? 0 : 1 }}
              transition={{ delay: index * 0.005 }}
              onClick={() => !isEmpty && handleDayClick(date, record)}
              whileHover={!isEmpty ? { scale: 1.05 } : {}}
              whileTap={!isEmpty ? { scale: 0.95 } : {}}
            >
              {!isEmpty && (
                <>
                  <span className={clsx(
                    'font-medium',
                    record?.steps ? 'text-white' : 'text-[#1d1d1f]'
                  )}>
                    {format(new Date(date), 'd')}
                  </span>
                  {record && record.steps > 0 && (
                    <span className="text-[10px] text-white/80">
                      {record.steps >= 1000 ? `${(record.steps / 1000).toFixed(1)}k` : record.steps}
                    </span>
                  )}
                </>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editingDate && (
          <motion.div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseEdit}
          >
            <motion.div
              className="bg-white rounded-2xl p-6 w-full max-w-sm"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-[#1d1d1f]">
                  编辑 {editingDate}
                </h3>
                <button
                  onClick={handleCloseEdit}
                  className="p-2 hover:bg-[#f5f5f7] rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-[#6e6e73]" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-[#6e6e73] mb-2">
                    步数
                  </label>
                  <input
                    type="number"
                    value={editSteps}
                    onChange={(e) => setEditSteps(e.target.value)}
                    placeholder="请输入步数"
                    className="w-full px-4 py-3 rounded-xl border border-[#e8e8ed] focus:border-[#ff6b35] focus:ring-2 focus:ring-[#ff6b35]/20 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#6e6e73] mb-2">
                    体重 (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                    placeholder="选填"
                    className="w-full px-4 py-3 rounded-xl border border-[#e8e8ed] focus:border-[#ff6b35] focus:ring-2 focus:ring-[#ff6b35]/20 outline-none transition-all"
                  />
                </div>

                {editSteps && (
                  <div className="p-3 bg-[#f5f5f7] rounded-xl">
                    <p className="text-sm text-[#6e6e73]">
                      预计收益: 
                      <span className="font-bold text-[#ff6b35]">
                        ¥{calculateReward(parseInt(editSteps) || 0, settings).reward}
                      </span>
                    </p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={handleCloseEdit}
                  className="flex-1 py-3 rounded-xl border border-[#e8e8ed] text-[#6e6e73] font-medium hover:bg-[#f5f5f7] transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="flex-1 py-3 rounded-xl bg-[#ff6b35] text-white font-medium hover:bg-[#ff6b35]/90 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  保存
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trend Chart */}
      <div className="card-elevated p-5">
        <h3 className="text-lg font-bold text-[#1d1d1f] mb-4">月度趋势</h3>
        <TrendChart records={monthRecords} days={30} type="steps" height={200} />
      </div>

      {/* Poster Generator Modal */}
      <PosterGenerator
        isOpen={showPosterGenerator}
        onClose={() => setShowPosterGenerator(false)}
        currentMonth={currentMonth}
        dailyRecords={data.dailyRecords}
      />
    </motion.div>
  );
};

export default Statistics;
