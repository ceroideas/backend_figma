import React from 'react';
import { AnimatedElement } from '../../motion/AnimatedElement';
import { useTheme } from '../../theme/ThemeContext';

export interface ErrorBarProps {
  /** Center X position */
  x: number;
  /** Upper bound Y (already scaled to pixels) */
  upper: number;
  /** Lower bound Y (already scaled to pixels) */
  lower: number;
  capWidth?: number;
  stroke?: string;
  strokeWidth?: number;
  animate?: boolean;
  /** Stagger delay index for animation */
  animationIndex?: number;
}

const whiskerVariants = {
  hidden: { opacity: 0, scaleY: 0 },
  visible: (i: number) => ({
    opacity: 1,
    scaleY: 1,
    transition: { delay: i * 0.04, duration: 0.4 },
  }),
};

export function ErrorBar({
  x,
  upper,
  lower,
  capWidth = 8,
  stroke,
  strokeWidth = 1.5,
  animate = false,
  animationIndex = 0,
}: ErrorBarProps) {
  const { tokens } = useTheme();
  const color = stroke ?? tokens.colors.textMuted;
  const half = capWidth / 2;

  return (
    <AnimatedElement
      animate={animate}
      element="g"
      variants={whiskerVariants}
      custom={animationIndex}
    >
      {/* Vertical stem */}
      <line x1={x} y1={upper} x2={x} y2={lower} stroke={color} strokeWidth={strokeWidth} pointerEvents="none" />
      {/* Upper cap */}
      <line x1={x - half} y1={upper} x2={x + half} y2={upper} stroke={color} strokeWidth={strokeWidth} pointerEvents="none" />
      {/* Lower cap */}
      <line x1={x - half} y1={lower} x2={x + half} y2={lower} stroke={color} strokeWidth={strokeWidth} pointerEvents="none" />
    </AnimatedElement>
  );
}
