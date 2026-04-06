import { useState, useEffect, useCallback, useRef } from 'react';

interface MousePosition {
  x: number;
  y: number;
}

export const useMousePosition = () => {
  const [mousePosition, setMousePosition] = useState<MousePosition>({ x: 0, y: 0 });
  const frameRef = useRef<number>();

  const updateMousePosition = useCallback((e: MouseEvent) => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
    }
    frameRef.current = requestAnimationFrame(() => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    });
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', updateMousePosition);
    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [updateMousePosition]);

  return mousePosition;
};

interface CardTransform {
  rotateX: number;
  rotateY: number;
  translateZ: number;
}

export const useCardTilt = (ref: React.RefObject<HTMLElement>, intensity: number = 10) => {
  const [transform, setTransform] = useState<CardTransform>({ rotateX: 0, rotateY: 0, translateZ: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = element.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * intensity;
      const rotateX = -((e.clientY - centerY) / (rect.height / 2)) * intensity;

      setTransform({ rotateX, rotateY, translateZ: 20 });
    };

    const handleMouseLeave = () => {
      setTransform({ rotateX: 0, rotateY: 0, translateZ: 0 });
    };

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [ref, intensity]);

  return transform;
};
