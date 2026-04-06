import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import clsx from 'clsx';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  glowColor?: string;
  noTilt?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  intensity = 10,
  glowColor = 'rgba(255, 107, 53, 0.1)',
  noTilt = false,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 150, damping: 15, mass: 0.1 };
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [intensity, -intensity]), springConfig);
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-intensity, intensity]), springConfig);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (noTilt || !cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const normalizedX = (e.clientX - centerX) / (rect.width / 2);
    const normalizedY = (e.clientY - centerY) / (rect.height / 2);

    x.set(normalizedX * 0.5);
    y.set(normalizedY * 0.5);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  return (
    <motion.div
      ref={cardRef}
      className={clsx(
        'relative rounded-3xl overflow-hidden bg-white/80 backdrop-blur-xl',
        'border border-black/5 shadow-lg',
        className
      )}
      style={{
        rotateX: noTilt ? 0 : rotateX,
        rotateY: noTilt ? 0 : rotateY,
        transformStyle: 'preserve-3d',
        boxShadow: isHovered
          ? `0 25px 50px -12px rgba(0, 0, 0, 0.1), 0 0 40px ${glowColor}`
          : '0 4px 20px rgba(0, 0, 0, 0.06)',
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
    >
      {/* Inner glow effect */}
      <div
        className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{
          background: isHovered
            ? `radial-gradient(circle at ${50 + x.get() * 50}% ${50 + y.get() * 50}%, ${glowColor} 0%, transparent 60%)`
            : 'none',
          opacity: isHovered ? 0.5 : 0,
          transition: 'opacity 0.3s ease',
        }}
      />
      {children}
    </motion.div>
  );
};

export default GlassCard;
