import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Scale, TrendingDown, TrendingUp } from 'lucide-react';
import { Settings } from '../types';
import clsx from 'clsx';

interface WeightInputProps {
  initialWeight?: number;
  previousWeight?: number;
  settings: Settings;
  onSave: (weight: number) => void;
  existingRecord?: boolean;
}

export const WeightInput: React.FC<WeightInputProps> = ({
  initialWeight,
  previousWeight,
  settings,
  onSave,
  existingRecord = false,
}) => {
  const [weight, setWeight] = useState(initialWeight || 70);
  const [showConfirm, setShowConfirm] = useState(false);

  const targetWeight = settings.targetWeight || 65;
  const weightChange = previousWeight ? Number((weight - previousWeight).toFixed(1)) : 0;
  const toTarget = Number((weight - targetWeight).toFixed(1));

  const handleAdd = (amount: number) => {
    setWeight(prev => Number((prev + amount).toFixed(1)));
  };

  const handleSubtract = (amount: number) => {
    setWeight(prev => Number((prev - amount).toFixed(1)));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setWeight(isNaN(value) ? 0 : Math.min(Math.max(value, 0), 300));
  };

  const handleSave = () => {
    if (existingRecord) {
      setShowConfirm(true);
    } else {
      onSave(weight);
    }
  };

  const getStatusDisplay = () => {
    if (weightChange < 0) {
      return {
        icon: TrendingDown,
        text: `↓ ${Math.abs(weightChange)} kg 较上次`,
        color: 'text-[#34c759]',
        bgColor: 'bg-[#f0fff4]',
      };
    } else if (weightChange > 0) {
      return {
        icon: TrendingUp,
        text: `↑ ${weightChange} kg 较上次`,
        color: 'text-[#ff6b35]',
        bgColor: 'bg-[#fff5f2]',
      };
    } else {
      return {
        icon: Scale,
        text: toTarget > 0 ? `距离目标还有 ${toTarget} kg` : '已达到目标体重！🎉',
        color: toTarget > 0 ? 'text-[#007aff]' : 'text-[#34c759]',
        bgColor: toTarget > 0 ? 'bg-[#f0f7ff]' : 'bg-[#f0fff4]',
      };
    }
  };

  const statusDisplay = getStatusDisplay();
  const StatusIcon = statusDisplay.icon;

  // 计算 BMI
  const bmi = settings.height ? (weight / ((settings.height / 100) ** 2)).toFixed(1) : null;
  const getBmiStatus = (bmi: number) => {
    if (bmi < 18.5) return { text: '偏瘦', color: 'text-[#ff9500]' };
    if (bmi < 24) return { text: '正常', color: 'text-[#34c759]' };
    if (bmi < 28) return { text: '超重', color: 'text-[#ff6b35]' };
    return { text: '肥胖', color: 'text-[#ff3b30]' };
  };
  const bmiStatus = bmi ? getBmiStatus(parseFloat(bmi)) : null;

  return (
    <div className="space-y-4">
      {/* Weight Input Display */}
      <div className="text-center">
        <motion.div
          className="relative inline-block"
          whileTap={{ scale: 0.95 }}
        >
          <input
            type="number"
            step="0.1"
            value={weight}
            onChange={handleInputChange}
            className="text-5xl font-bold text-center bg-transparent border-none outline-none text-[#1d1d1f] w-40 placeholder-[#a1a1a6]"
            placeholder="0"
          />
          <span className="text-[#6e6e73] text-lg absolute right-0 bottom-2">kg</span>
        </motion.div>

        {/* BMI Display */}
        {bmi && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="text-[#6e6e73] text-sm">BMI {bmi}</span>
            <span className={clsx('text-sm font-medium', bmiStatus?.color)}>
              {bmiStatus?.text}
            </span>
          </div>
        )}
      </div>

      {/* Quick Adjust Buttons */}
      <div className="flex justify-center gap-3">
        <motion.button
          onClick={() => handleSubtract(0.5)}
          className="w-12 h-12 rounded-xl bg-[#f5f5f7] flex items-center justify-center text-[#1d1d1f] hover:bg-[#e8e8ed] transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Minus className="w-5 h-5" />
        </motion.button>
        <motion.button
          onClick={() => handleAdd(0.5)}
          className="w-12 h-12 rounded-xl bg-[#f5f5f7] flex items-center justify-center text-[#1d1d1f] hover:bg-[#e8e8ed] transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <Plus className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Quick Add Values */}
      <div className="flex justify-center gap-2">
        {[0.1, 0.5, 1].map((amount) => (
          <motion.button
            key={amount}
            onClick={() => handleAdd(amount)}
            className="px-3 py-1.5 rounded-lg bg-[#f5f5f7] text-[#6e6e73] text-sm hover:bg-[#e8e8ed] hover:text-[#1d1d1f] transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            +{amount}
          </motion.button>
        ))}
      </div>

      {/* Status Indicator */}
      <AnimatePresence mode="wait">
        <motion.div
          key={weightChange}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={clsx(
            'flex items-center justify-center gap-2 p-3 rounded-2xl',
            statusDisplay.bgColor
          )}
        >
          <StatusIcon className={clsx('w-5 h-5', statusDisplay.color)} />
          <span className={clsx('font-medium', statusDisplay.color)}>
            {statusDisplay.text}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Target Weight Progress */}
      {settings.targetWeight && (
        <div>
          <div className="flex justify-between text-sm mb-1.5">
            <span className="text-[#6e6e73]">目标体重</span>
            <span className="text-[#1d1d1f] font-medium">{targetWeight} kg</span>
          </div>
          <div className="h-2 bg-[#f5f5f7] rounded-full overflow-hidden">
            <motion.div
              className={clsx(
                'h-full rounded-full',
                toTarget <= 0 ? 'bg-[#34c759]' : 'bg-[#007aff]'
              )}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(Math.max(((targetWeight - weight + 10) / 20) * 100, 0), 100)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      )}

      {/* Save Button */}
      <motion.button
        onClick={handleSave}
        className={clsx(
          'w-full py-3.5 rounded-xl font-semibold text-base transition-all',
          weight > 0
            ? 'bg-[#007aff] text-white shadow-lg shadow-[#007aff]/25'
            : 'bg-[#f5f5f7] text-[#a1a1a6] cursor-not-allowed'
        )}
        whileHover={weight > 0 ? { scale: 1.02 } : {}}
        whileTap={weight > 0 ? { scale: 0.98 } : {}}
        disabled={weight <= 0}
      >
        {existingRecord ? '更新体重' : '记录体重'}
      </motion.button>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowConfirm(false)}
          >
            <motion.div
              className="relative bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-[#1d1d1f] mb-2">覆盖已有记录？</h3>
              <p className="text-[#6e6e73] mb-6">该日期已有体重记录，是否覆盖？</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-[#f5f5f7] text-[#1d1d1f] font-medium hover:bg-[#e8e8ed] transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    onSave(weight);
                    setShowConfirm(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#007aff] text-white font-medium hover:bg-[#0066d4] transition-colors"
                >
                  确认覆盖
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WeightInput;
