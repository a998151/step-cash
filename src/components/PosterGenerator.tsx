import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, X, Download, Check } from 'lucide-react';
import { DailyRecord } from '../types';
import { calculateMonthlyStats } from '../utils';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface PosterGeneratorProps {
  currentMonth: Date;
  dailyRecords: DailyRecord[];
  onClose: () => void;
  isOpen: boolean;
}

interface PosterData {
  monthStr: string;
  year: number;
  month: number;
  totalReward: number;
  totalSteps: number;
  achievedDays: number;
  premiumDays: number;
  calendarDays: Array<{
    date: string;
    steps?: number;
    level?: string;
    isEmpty: boolean;
  }>;
}

export const PosterGenerator: React.FC<PosterGeneratorProps> = ({
  currentMonth,
  dailyRecords,
  onClose,
  isOpen,
}) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 绘制圆角矩形辅助函数
  const roundRect = (
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) => {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r);
    ctx.closePath();
  };

  // 准备海报数据
  const preparePosterData = useCallback((): PosterData => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth() + 1;
    const monthStr = format(currentMonth, 'yyyy-MM');
    
    const stats = calculateMonthlyStats(dailyRecords, monthStr);
    
    // 生成日历数据
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });
    const firstDayOfWeek = getDay(start);
    
    const calendarDays: Array<{ date: string; steps?: number; level?: string; isEmpty: boolean }> = [];
    
    // 填充空白
    for (let i = 0; i < firstDayOfWeek; i++) {
      calendarDays.push({ date: '', isEmpty: true });
    }
    
    // 填充日期
    days.forEach(date => {
      const dateStr = format(date, 'yyyy-MM-dd');
      const record = dailyRecords.find(r => r.date === dateStr);
      calendarDays.push({
        date: dateStr,
        steps: record?.steps,
        level: record?.level,
        isEmpty: false,
      });
    });
    
    return {
      monthStr,
      year,
      month,
      totalReward: stats.totalReward,
      totalSteps: stats.totalSteps,
      achievedDays: stats.premiumDays + stats.basicDays,
      premiumDays: stats.premiumDays,
      calendarDays,
    };
  }, [currentMonth, dailyRecords]);

  // 获取等级颜色
  const getLevelColor = (level?: string): string => {
    switch (level) {
      case 'premium':
        return '#ff6b35';
      case 'basic':
        return '#34c759';
      default:
        return '#e8e8ed';
    }
  };

  // 绘制海报
  const drawPoster = useCallback((canvas: HTMLCanvasElement, isPreview: boolean = false): string => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const data = preparePosterData();
    const scale = isPreview ? 1 : 2; // 高清输出时放大
    const width = 375 * scale;
    const height = 720 * scale;
    
    canvas.width = width;
    canvas.height = height;

    // 背景
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, '#ffffff');
    gradient.addColorStop(1, '#f5f5f7');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 顶部装饰条
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(0, 0, width, 6 * scale);

    // 标题
    ctx.fillStyle = '#1d1d1f';
    ctx.font = `bold ${24 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(`${data.year}年${data.month}月运动报告`, width / 2, 60 * scale);

    // 副标题
    ctx.fillStyle = '#6e6e73';
    ctx.font = `${14 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText('StepCash 步数激励', width / 2, 85 * scale);

    // 统计卡片区域
    const cardY = 110 * scale;
    const cardWidth = (width - 48 * scale) / 2;
    const cardHeight = 85 * scale;
    const cardGap = 16 * scale;

    const stats = [
      { label: '本月收益', value: `¥${data.totalReward}`, color: '#ff6b35' },
      { label: '总步数', value: data.totalSteps.toLocaleString(), color: '#1d1d1f' },
      { label: '达标天数', value: `${data.achievedDays}天`, color: '#34c759' },
      { label: '高级达标', value: `${data.premiumDays}天`, color: '#af52de' },
    ];

    stats.forEach((stat, index) => {
      const col = index % 2;
      const row = Math.floor(index / 2);
      const x = 24 * scale + col * (cardWidth + cardGap);
      const y = cardY + row * (cardHeight + cardGap);

      // 卡片背景
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      roundRect(ctx, x, y, cardWidth, cardHeight, 12 * scale);
      ctx.fill();

      // 卡片阴影
      ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
      ctx.shadowBlur = 8 * scale;
      ctx.shadowOffsetY = 2 * scale;
      ctx.fill();
      ctx.shadowColor = 'transparent';

      // 标签
      ctx.fillStyle = '#6e6e73';
      ctx.font = `${12 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(stat.label, x + 16 * scale, y + 28 * scale);

      // 数值
      ctx.fillStyle = stat.color;
      ctx.font = `bold ${22 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.fillText(stat.value, x + 16 * scale, y + 60 * scale);
    });

    // 日历区域
    const calendarY = cardY + 2 * (cardHeight + cardGap) + 20 * scale;
    
    // 日历标题
    ctx.fillStyle = '#1d1d1f';
    ctx.font = `bold ${16 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('本月运动日历', 24 * scale, calendarY);

    // 星期标题
    const weekDays = ['日', '一', '二', '三', '四', '五', '六'];
    const cellSize = 42 * scale;
    const calendarStartX = (width - 7 * cellSize) / 2;
    const calendarStartY = calendarY + 20 * scale;

    ctx.font = `${11 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillStyle = '#a1a1a6';
    ctx.textAlign = 'center';
    weekDays.forEach((day, index) => {
      ctx.fillText(day, calendarStartX + cellSize * index + cellSize / 2, calendarStartY);
    });

    // 日历格子
    data.calendarDays.forEach((day, index) => {
      const col = index % 7;
      const row = Math.floor(index / 7);
      const x = calendarStartX + col * cellSize;
      const y = calendarStartY + 10 * scale + row * (cellSize + 4 * scale);

      if (day.isEmpty) return;

      const dayNum = parseInt(day.date.split('-')[2], 10);
      
      // 绘制背景
      ctx.fillStyle = getLevelColor(day.level);
      ctx.beginPath();
      roundRect(ctx, x + 2 * scale, y, cellSize - 4 * scale, cellSize - 4 * scale, 8 * scale);
      ctx.fill();

      // 绘制日期数字
      ctx.fillStyle = day.steps ? '#ffffff' : '#1d1d1f';
      ctx.font = `${12 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(dayNum.toString(), x + cellSize / 2, y + 20 * scale);

      // 绘制步数
      if (day.steps && day.steps > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.font = `${9 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        const stepsText = day.steps >= 1000 ? `${(day.steps / 1000).toFixed(1)}k` : day.steps.toString();
        ctx.fillText(stepsText, x + cellSize / 2, y + 34 * scale);
      }
    });

    // 底部标语
    const footerY = height - 50 * scale;
    ctx.fillStyle = '#6e6e73';
    ctx.font = `${12 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('坚持运动，收获健康与奖励', width / 2, footerY);

    // Logo
    ctx.fillStyle = '#ff6b35';
    ctx.font = `bold ${14 * scale}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    ctx.fillText('StepCash', width / 2, footerY + 25 * scale);

    return canvas.toDataURL('image/png', 0.9);
  }, [preparePosterData]);

  // 生成预览
  const handleGeneratePreview = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsGenerating(true);
    
    // 使用 setTimeout 让 UI 有时间更新
    setTimeout(() => {
      const dataUrl = drawPoster(canvas, true);
      setPreviewUrl(dataUrl);
      setIsGenerating(false);
    }, 100);
  }, [drawPoster]);

  // 生成并下载海报
  const handleDownloadPoster = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsGenerating(true);
    
    setTimeout(() => {
      const dataUrl = drawPoster(canvas, false);
      
      // 创建下载链接
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `stepcash_poster_${format(currentMonth, 'yyyy-MM')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setIsGenerating(false);
    }, 100);
  }, [drawPoster, currentMonth]);

  // 当弹窗打开时自动生成预览
  React.useEffect(() => {
    if (isOpen && !previewUrl && !isGenerating) {
      handleGeneratePreview();
    }
  }, [isOpen, previewUrl, isGenerating, handleGeneratePreview]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="bg-white rounded-3xl w-full max-w-sm overflow-hidden"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-[#e8e8ed]">
            <h3 className="text-lg font-bold text-[#1d1d1f]">生成月度海报</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-[#f5f5f7] rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-[#6e6e73]" />
            </button>
          </div>

          {/* Preview Area */}
          <div className="p-4">
            <div className="bg-[#f5f5f7] rounded-2xl p-4 flex items-center justify-center min-h-[400px]">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-3">
                  <motion.div
                    className="w-10 h-10 border-3 border-[#ff6b35]/20 border-t-[#ff6b35] rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                  <p className="text-[#6e6e73] text-sm">生成中...</p>
                </div>
              ) : previewUrl ? (
                <motion.img
                  src={previewUrl}
                  alt="月度海报预览"
                  className="max-w-full rounded-xl shadow-lg"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-[#6e6e73]">
                  <ImageIcon className="w-12 h-12" />
                  <p className="text-sm">点击生成预览</p>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="p-4 pt-0 flex gap-3">
            {!previewUrl ? (
              <motion.button
                onClick={handleGeneratePreview}
                disabled={isGenerating}
                className="flex-1 py-3 rounded-xl bg-[#ff6b35] text-white font-medium hover:bg-[#ff6b35]/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                whileTap={{ scale: 0.98 }}
              >
                <ImageIcon className="w-4 h-4" />
                生成预览
              </motion.button>
            ) : (
              <>
                <motion.button
                  onClick={() => {
                    setPreviewUrl(null);
                    handleGeneratePreview();
                  }}
                  disabled={isGenerating}
                  className="flex-1 py-3 rounded-xl border border-[#e8e8ed] text-[#6e6e73] font-medium hover:bg-[#f5f5f7] transition-colors disabled:opacity-50"
                  whileTap={{ scale: 0.98 }}
                >
                  重新生成
                </motion.button>
                <motion.button
                  onClick={handleDownloadPoster}
                  disabled={isGenerating}
                  className="flex-1 py-3 rounded-xl bg-[#ff6b35] text-white font-medium hover:bg-[#ff6b35]/90 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  whileTap={{ scale: 0.98 }}
                >
                  <Check className="w-4 h-4" />
                  确认保存
                </motion.button>
              </>
            )}
          </div>

          {/* Hidden Canvas */}
          <canvas
            ref={canvasRef}
            className="hidden"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PosterGenerator;
