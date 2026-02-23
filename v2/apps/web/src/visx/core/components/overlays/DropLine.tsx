import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

export interface DropLineProps {
  /** Point X */
  x: number;
  /** Point Y */
  y: number;
  /** Axis position the line drops to */
  target: number;
  orientation?: 'vertical' | 'horizontal';
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
}

export function DropLine({
  x,
  y,
  target,
  orientation = 'vertical',
  stroke,
  strokeWidth = 1,
  strokeDasharray = '3 2',
}: DropLineProps) {
  const { tokens } = useTheme();
  const color = stroke ?? tokens.colors.textMuted;

  const lineProps = orientation === 'vertical'
    ? { x1: x, y1: y, x2: x, y2: target }
    : { x1: x, y1: y, x2: target, y2: y };

  return <line {...lineProps} stroke={color} strokeWidth={strokeWidth} strokeDasharray={strokeDasharray} pointerEvents="none" />;
}
