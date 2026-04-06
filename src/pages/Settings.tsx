import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Target,
  Upload,
  Trash2,
  ChevronRight,
  AlertTriangle,
  Check,
  Scale,
  Ruler,
  LogOut
} from 'lucide-react';

import { AppData, Settings as SettingsType } from '../types';
import { settingsApi, recordsApi } from '../api/client';
import { useAuth } from '../hooks/useAuth';
import clsx from 'clsx';

interface SettingsProps {
  data: AppData;
  onUpdate: (data: AppData) => void;
}

export const Settings: React.FC<SettingsProps> = ({ data, onUpdate }) => {
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showThresholdSettings, setShowThresholdSettings] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const { logout } = useAuth();

  const updateSettings = useCallback(async (newSettings: Partial<SettingsType>) => {
    setIsSaving(true);
    try {
      await settingsApi.update(newSettings);
      onUpdate({
        ...data,
        settings: { ...data.settings, ...newSettings },
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (error) {
      console.error('Failed to update settings:', error);
      alert('保存设置失败');
    } finally {
      setIsSaving(false);
    }
  }, [data, onUpdate]);

  const handleExportCSV = async () => {
    try {
      const { records } = await recordsApi.getAll();
      const headers = ['日期', '步数', '收益', '体重(kg)'];
      const rows = records.map(r => [r.date, r.steps, r.reward, r.weight || '']);
      const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `stepcash_records_${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出失败');
    }
  };

  const SettingItem = ({
    icon: Icon,
    title,
    subtitle,
    onClick,
    rightElement,
    color = 'blue'
  }: {
    icon: typeof Target;
    title: string;
    subtitle?: string;
    onClick?: () => void;
    rightElement?: React.ReactNode;
    color?: 'blue' | 'orange' | 'pink' | 'green' | 'red' | 'cyan';
  }) => {
    const colorClasses = {
      blue: 'bg-[#f0f7ff] text-[#007aff]',
      orange: 'bg-[#fff5f2] text-[#ff6b35]',
      pink: 'bg-[#fff5f8] text-[#ff2d55]',
      green: 'bg-[#f0fff4] text-[#34c759]',
      red: 'bg-[#fff2f2] text-[#ff3b30]',
      cyan: 'bg-[#f0fdff] text-[#5ac8fa]',
    };

    return (
      <motion.div
        className={clsx(
          'flex items-center gap-4 p-4 rounded-2xl bg-[#f5f5f7]',
          onClick && 'cursor-pointer hover:bg-[#e8e8ed] transition-colors active:scale-[0.98]'
        )}
        onClick={onClick}
        whileTap={onClick ? { scale: 0.98 } : {}}
      >
        <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', colorClasses[color])}>
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="text-[#1d1d1f] font-medium">{title}</p>
          {subtitle && <p className="text-[#6e6e73] text-sm">{subtitle}</p>}
        </div>
        {rightElement || (onClick && <ChevronRight className="w-5 h-5 text-[#a1a1a6]" />)}
      </motion.div>
    );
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
          <h2 className="text-2xl font-bold text-[#1d1d1f]">设置</h2>
          <p className="text-[#6e6e73] text-sm">管理您的步数目标和数据</p>
        </div>
        {saveSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-1 text-[#34c759] text-sm"
          >
            <Check className="w-4 h-4" />
            已保存
          </motion.div>
        )}
      </div>

      {/* Goal Settings */}
      <div className="card-elevated p-5">
        <h3 className="text-lg font-bold text-[#1d1d1f] mb-4">目标设置</h3>

        <div className="space-y-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[#6e6e73] text-sm">每日目标步数</label>
              <span className="text-[#ff6b35] font-semibold">{data.settings.dailyGoal.toLocaleString()} 步</span>
            </div>
            <input
              type="range"
              min="3000"
              max="20000"
              step="500"
              value={data.settings.dailyGoal}
              onChange={(e) => updateSettings({ dailyGoal: parseInt(e.target.value) })}
              disabled={isSaving}
              className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#ff6b35] disabled:opacity-50"
            />
            <div className="flex justify-between text-[#a1a1a6] text-xs mt-1">
              <span>3,000</span>
              <span>20,000</span>
            </div>
          </div>

          {/* Threshold Settings Toggle */}
          <motion.button
            onClick={() => setShowThresholdSettings(!showThresholdSettings)}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#f5f5f7] text-left hover:bg-[#e8e8ed] transition-colors"
          >
            <span className="text-[#1d1d1f] text-sm font-medium">自定义收益档位</span>
            <motion.div
              animate={{ rotate: showThresholdSettings ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              <ChevronRight className="w-5 h-5 text-[#a1a1a6] rotate-90" />
            </motion.div>
          </motion.button>

          <AnimatePresence>
            {showThresholdSettings && (
              <motion.div
                className="space-y-5 pt-2"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {/* Basic Threshold */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[#6e6e73] text-sm">基础档步数</label>
                    <span className="text-[#ff6b35] font-semibold">{data.settings.basicThreshold.toLocaleString()} 步</span>
                  </div>
                  <input
                    type="range"
                    min="3000"
                    max="15000"
                    step="500"
                    value={data.settings.basicThreshold}
                    onChange={(e) => updateSettings({ basicThreshold: parseInt(e.target.value) })}
                    disabled={isSaving}
                    className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#ff6b35] disabled:opacity-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[#6e6e73] text-sm">基础档收益</label>
                    <span className="text-[#ff6b35] font-semibold">¥{data.settings.basicReward}</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="100"
                    step="5"
                    value={data.settings.basicReward}
                    onChange={(e) => updateSettings({ basicReward: parseInt(e.target.value) })}
                    disabled={isSaving}
                    className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#ff6b35] disabled:opacity-50"
                  />
                </div>

                {/* Premium Threshold */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[#6e6e73] text-sm">高级档步数</label>
                    <span className="text-[#af52de] font-semibold">{data.settings.premiumThreshold.toLocaleString()} 步</span>
                  </div>
                  <input
                    type="range"
                    min="8000"
                    max="30000"
                    step="500"
                    value={data.settings.premiumThreshold}
                    onChange={(e) => updateSettings({ premiumThreshold: parseInt(e.target.value) })}
                    disabled={isSaving}
                    className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#af52de] disabled:opacity-50"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[#6e6e73] text-sm">高级档收益</label>
                    <span className="text-[#af52de] font-semibold">¥{data.settings.premiumReward}</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="200"
                    step="5"
                    value={data.settings.premiumReward}
                    onChange={(e) => updateSettings({ premiumReward: parseInt(e.target.value) })}
                    disabled={isSaving}
                    className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#af52de] disabled:opacity-50"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Health Settings */}
      <div className="card-elevated p-5">
        <h3 className="text-lg font-bold text-[#1d1d1f] mb-4">健康设置</h3>

        <div className="space-y-5">
          {/* Target Weight */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#007aff]" />
                <label className="text-[#6e6e73] text-sm">目标体重</label>
              </div>
              <span className="text-[#007aff] font-semibold">{data.settings.targetWeight || 65} kg</span>
            </div>
            <input
              type="range"
              min="40"
              max="150"
              step="0.5"
              value={data.settings.targetWeight || 65}
              onChange={(e) => updateSettings({ targetWeight: parseFloat(e.target.value) })}
              disabled={isSaving}
              className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#007aff] disabled:opacity-50"
            />
            <div className="flex justify-between text-[#a1a1a6] text-xs mt-1">
              <span>40 kg</span>
              <span>150 kg</span>
            </div>
          </div>

          {/* Height for BMI */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-[#007aff]" />
                <label className="text-[#6e6e73] text-sm">身高（用于计算BMI）</label>
              </div>
              <span className="text-[#007aff] font-semibold">{data.settings.height || 170} cm</span>
            </div>
            <input
              type="range"
              min="100"
              max="250"
              step="1"
              value={data.settings.height || 170}
              onChange={(e) => updateSettings({ height: parseInt(e.target.value) })}
              disabled={isSaving}
              className="w-full h-2 bg-[#f5f5f7] rounded-full appearance-none cursor-pointer accent-[#007aff] disabled:opacity-50"
            />
            <div className="flex justify-between text-[#a1a1a6] text-xs mt-1">
              <span>100 cm</span>
              <span>250 cm</span>
            </div>
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="card-elevated p-5">
        <h3 className="text-lg font-bold text-[#1d1d1f] mb-4">数据管理</h3>

        <div className="space-y-3">
          <SettingItem
            icon={Upload}
            title="导出 CSV 表格"
            subtitle="下载所有记录为 CSV 文件"
            onClick={handleExportCSV}
            color="green"
          />

          <SettingItem
            icon={LogOut}
            title="退出登录"
            subtitle="安全退出当前账号"
            onClick={logout}
            color="orange"
          />

          <SettingItem
            icon={Trash2}
            title="清空所有数据"
            subtitle="此操作不可恢复（仅删除当前账号数据）"
            onClick={() => setShowResetConfirm(true)}
            color="red"
          />
        </div>
      </div>

      {/* App Info */}
      <div className="text-center text-[#a1a1a6] text-sm">
        <p>StepCash v1.0.0</p>
        <p className="mt-1">让每一步都有价值</p>
      </div>

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetConfirm && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/30 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowResetConfirm(false)}
          >
            <motion.div
              className="relative bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-[#fff2f2] flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-[#ff3b30]" />
                </div>
                <h3 className="text-xl font-bold text-[#1d1d1f]">确认清空数据？</h3>
              </div>

              <p className="text-[#6e6e73] mb-6">
                这将删除您账号下的所有步数和体重记录，此操作不可恢复。
              </p>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 py-3 rounded-xl bg-[#f5f5f7] text-[#1d1d1f] font-medium hover:bg-[#e8e8ed] transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={() => {
                    setShowResetConfirm(false);
                    alert('此功能需要后端支持删除所有记录');
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#ff3b30] text-white font-medium hover:bg-[#e52e2e] transition-colors"
                >
                  确认清空
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Settings;
