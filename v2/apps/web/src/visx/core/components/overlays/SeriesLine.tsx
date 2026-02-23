import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

export interface SeriesLineProps {
  /** Array of points to connect: [{x, y}] */
  points: { x: number; y: number }[];
  stroke?: string;
  strokeWidth?: number;
  strokeDasharray?: string;
  /** Conditional rendering toggle. Default: true */
  show?: boolean;
}

/**
 * Thin connecting line drawn between stacked bar/column segments
 * across categories. Used in Excel's "Series Lines" feature to
 * visually link the same series across adjacent stacked bars.
 */
export function SeriesLine({
  points,
  stroke,
  strokeWidth = 1,
  strokeDasharray,
  show = true,
}: SeriesLineProps) {
  const { tokens } = useTheme();
  if (!show || points.length < 2) return null;

  const color = stroke ?? tokens.colors.textMuted;
  const d = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`)
    .join(' ');

  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeDasharray={strokeDasharray}
      pointerEvents="none"
    />
  );
}
