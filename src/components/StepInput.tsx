import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Footprints, Trophy, Target } from 'lucide-react';
import { Settings } from '../types';
import { calculateReward } from '../utils';
import clsx from 'clsx';

interface StepInputProps {
  initialSteps?: number;
  settings: Settings;
  onSave: (steps: number) => void;
  existingRecord?: boolean;
}

export const StepInput: React.FC<StepInputProps> = ({
  initialSteps = 0,
  settings,
  onSave,
  existingRecord = false,
}) => {
  const [steps, setSteps] = useState(initialSteps);
  const [showConfirm, setShowConfirm] = useState(false);

  const { reward, level } = calculateReward(steps, settings);

  const quickAddButtons = [1000, 2000, 5000];

  const handleAdd = (amount: number) => {
    setSteps(prev => Math.min(prev + amount, 50000));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 0;
    setSteps(Math.min(Math.max(value, 0), 50000));
  };

  const handleSave = () => {
    if (existingRecord) {
      setShowConfirm(true);
    } else {
      onSave(steps);
    }
  };

  const getLevelDisplay = () => {
    switch (level) {
      case 'premium':
        return {
          icon: Trophy,
          text: `🏆 已达成高级档，预计收益 ¥${reward}`,
          color: 'text-[#af52de]',
          bgColor: 'bg-[#faf5ff]',
          progressColor: 'bg-[#af52de]',
        };
      case 'basic':
        return {
          icon: Target,
          text: `🎯 已达成基础档，预计收益 ¥${reward}`,
          color: 'text-[#ff6b35]',
          bgColor: 'bg-[#fff5f2]',
          progressColor: 'bg-[#ff6b35]',
        };
      default:
        return {
          icon: Footprints,
          text: `💪 再走 ${settings.basicThreshold - steps} 步即可达标`,
          color: 'text-[#6e6e73]',
          bgColor: 'bg-[#f5f5f7]',
          progressColor: 'bg-[#007aff]',
        };
    }
  };

  const levelDisplay = getLevelDisplay();
  const LevelIcon = levelDisplay.icon;

  return (
    <div className="space-y-4">
      {/* Step Input Display */}
      <div className="text-center">
        <motion.div
          className="relative inline-block"
          whileTap={{ scale: 0.95 }}
        >
          <input
            type="number"
            value={steps || ''}
            onChange={handleInputChange}
            className="text-5xl font-bold text-center bg-transparent border-none outline-none text-[#1d1d1f] w-48 placeholder-[#a1a1a6]"
            placeholder="0"
          />
          <span className="text-[#6e6e73] text-lg absolute right-0 bottom-2">步</span>
        </motion.div>

        {/* Progress to goal */}
        <div className="mt-4 px-2">
          <div className="h-2.5 bg-[#f5f5f7] rounded-full overflow-hidden">
            <motion.div
              className={clsx('h-full rounded-full', levelDisplay.progressColor)}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((steps / settings.premiumThreshold) * 100, 100)}%` }}
              transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            />
          </div>
          <div className="flex justify-between text-xs text-[#a1a1a6] mt-2">
            <span>0</span>
            <span className="text-[#ff6b35]">{settings.basicThreshold}</span>
            <span className="text-[#af52de]">{settings.premiumThreshold}</span>
          </div>
        </div>
      </div>

      {/* Quick Add Buttons */}
      <div className="flex justify-center gap-2">
        {quickAddButtons.map((amount) => (
          <motion.button
            key={amount}
            onClick={() => handleAdd(amount)}
            className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#f5f5f7] text-[#1d1d1f] text-sm font-medium hover:bg-[#e8e8ed] transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Plus className="w-4 h-4" />
            {amount}
          </motion.button>
        ))}
      </div>

      {/* Level Indicator */}
      <AnimatePresence mode="wait">
        <motion.div
          key={level}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className={clsx(
            'flex items-center justify-center gap-2 p-4 rounded-2xl',
            levelDisplay.bgColor
          )}
        >
          <LevelIcon className={clsx('w-5 h-5', levelDisplay.color)} />
          <span className={clsx('font-medium', levelDisplay.color)}>
            {levelDisplay.text}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Save Button */}
      <motion.button
        onClick={handleSave}
        className={clsx(
          'w-full py-3.5 rounded-xl font-semibold text-base transition-all',
          steps > 0
            ? 'btn-accent'
            : 'bg-[#f5f5f7] text-[#a1a1a6] cursor-not-allowed'
        )}
        whileHover={steps > 0 ? { scale: 1.02 } : {}}
        whileTap={steps > 0 ? { scale: 0.98 } : {}}
        disabled={steps === 0}
      >
        {existingRecord ? '更新记录' : '保存记录'}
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
              <p className="text-[#6e6e73] mb-6">该日期已有步数记录，是否覆盖？</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-[#f5f5f7] text-[#1d1d1f] font-medium hover:bg-[#e8e8ed] transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    onSave(steps);
                    setShowConfirm(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#ff6b35] text-white font-medium hover:bg-[#e85a2a] transition-colors"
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

export default StepInput;
