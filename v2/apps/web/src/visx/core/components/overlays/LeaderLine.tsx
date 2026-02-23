import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

export interface LeaderLineProps {
  /** Start x (typically the arc centroid or slice edge) */
  x1: number;
  /** Start y */
  y1: number;
  /** Elbow / midpoint x */
  mx: number;
  /** Elbow / midpoint y */
  my: number;
  /** End x (typically the label position) */
  x2: number;
  /** End y */
  y2: number;
  stroke?: string;
  strokeWidth?: number;
  /** Conditional rendering toggle. Default: true */
  show?: boolean;
}

/**
 * Thin two-segment connector line used in pie/doughnut charts
 * to connect data labels to their corresponding slices.
 * Renders as an elbow path: start → mid → end.
 */
export function LeaderLine({
  x1,
  y1,
  mx,
  my,
  x2,
  y2,
  stroke,
  strokeWidth = 1,
  show = true,
}: LeaderLineProps) {
  const { tokens } = useTheme();
  if (!show) return null;

  const color = stroke ?? tokens.colors.textMuted;
  const d = `M${x1},${y1} L${mx},${my} L${x2},${y2}`;

  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      pointerEvents="none"
    />
  );
}
