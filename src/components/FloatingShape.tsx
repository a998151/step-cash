import React from 'react';
import { motion } from 'framer-motion';

interface FloatingShapeProps {
  className?: string;
  color?: string;
  size?: number;
  delay?: number;
  duration?: number;
  blur?: boolean;
}

export const FloatingShape: React.FC<FloatingShapeProps> = ({
  className = '',
  color = 'rgba(255, 255, 255, 0.2)',
  size = 100,
  delay = 0,
  duration = 6,
  blur = true,
}) => {
  const shapes = ['circle', 'square', 'triangle'] as const;
  const shape = shapes[Math.floor(Math.random() * shapes.length)];

  const shapeVariants = {
    animate: {
      y: [0, -30, 0],
      rotate: [0, 360],
      scale: [1, 1.1, 1],
      transition: {
        y: {
          duration,
          repeat: Infinity,
          ease: 'easeInOut',
          delay,
        },
        rotate: {
          duration: duration * 2,
          repeat: Infinity,
          ease: 'linear',
          delay,
        },
        scale: {
          duration: duration / 2,
          repeat: Infinity,
          ease: 'easeInOut',
          delay,
        },
      },
    },
  };

  const renderShape = () => {
    const style = {
      width: size,
      height: size,
      background: color,
      filter: blur ? `blur(${size / 8}px)` : 'none',
    };

    switch (shape) {
      case 'circle':
        return <div className="rounded-full" style={style} />;
      case 'square':
        return <div className="rounded-2xl" style={style} />;
      case 'triangle':
        return (
          <div
            style={{
              width: 0,
              height: 0,
              borderLeft: `${size / 2}px solid transparent`,
              borderRight: `${size / 2}px solid transparent`,
              borderBottom: `${size}px solid ${color}`,
              filter: blur ? `blur(${size / 8}px)` : 'none',
            }}
          />
        );
      default:
        return null;
    }
  };

  return (
    <motion.div
      className={`absolute pointer-events-none ${className}`}
      variants={shapeVariants}
      animate="animate"
    >
      {renderShape()}
    </motion.div>
  );
};

export default FloatingShape;
