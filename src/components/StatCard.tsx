import React from 'react';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { AnimatedNumber } from './AnimatedNumber';
import clsx from 'clsx';

interface StatCardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  icon: LucideIcon;
  color: 'orange' | 'pink' | 'blue' | 'green' | 'purple';
  subtitle?: string;
  delay?: number;
}

const colorMap = {
  orange: {
    bg: 'bg-orange-500/20',
    text: 'text-orange-600',
    glow: 'rgba(251, 146, 60, 0.4)',
  },
  pink: {
    bg: 'bg-pink-500/20',
    text: 'text-pink-600',
    glow: 'rgba(244, 114, 182, 0.4)',
  },
  blue: {
    bg: 'bg-blue-500/20',
    text: 'text-blue-600',
    glow: 'rgba(96, 165, 250, 0.4)',
  },
  green: {
    bg: 'bg-green-500/20',
    text: 'text-green-600',
    glow: 'rgba(74, 222, 128, 0.4)',
  },
  purple: {
    bg: 'bg-purple-500/20',
    text: 'text-purple-600',
    glow: 'rgba(167, 139, 250, 0.4)',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  prefix = '',
  suffix = '',
  icon: Icon,
  color,
  subtitle,
  delay = 0,
}) => {
  const colors = colorMap[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.5,
        delay,
        type: 'spring',
        stiffness: 100,
        damping: 15
      }}
    >
      <GlassCard
        className="p-5 h-full"
        glowColor={colors.glow}
        intensity={8}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-white/70 text-sm font-medium mb-1">{title}</p>
            <div className="flex items-baseline gap-1">
              <AnimatedNumber
                value={value}
                prefix={prefix}
                suffix={suffix}
                className={clsx('text-2xl font-bold', colors.text)}
              />
            </div>
            {subtitle && (
              <p className="text-white/50 text-xs mt-1">{subtitle}</p>
            )}
          </div>
          <motion.div
            className={clsx(
              'p-3 rounded-2xl',
              colors.bg
            )}
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Icon className={clsx('w-6 h-6', colors.text)} />
          </motion.div>
        </div>
      </GlassCard>
    </motion.div>
  );
};

export default StatCard;
