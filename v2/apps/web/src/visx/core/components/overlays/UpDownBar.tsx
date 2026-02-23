import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

export interface UpDownBarProps {
  /** X position of the bar */
  x: number;
  /** Top of the bar (min of the two values) */
  yTop: number;
  /** Bottom of the bar (max of the two values) */
  yBottom: number;
  /** Bar width in pixels */
  width: number;
  /** Whether the change is positive (up) or negative (down) */
  isUp: boolean;
  /** Override the up color (green) */
  upFill?: string;
  /** Override the down color (red) */
  downFill?: string;
  /** Fill opacity. Default: 0.6 */
  fillOpacity?: number;
  /** Optional border stroke width. Default: 1 */
  strokeWidth?: number;
  /** Conditional rendering toggle. Default: true */
  show?: boolean;
}

/**
 * Colored rectangle drawn between two series values showing gain/loss.
 * Used in stock charts and line chart "up/down bars" to highlight
 * the difference between two series at each category.
 */
export function UpDownBar({
  x,
  yTop,
  yBottom,
  width,
  isUp,
  upFill,
  downFill,
  fillOpacity = 0.6,
  strokeWidth = 1,
  show = true,
}: UpDownBarProps) {
  const { tokens } = useTheme();
  if (!show) return null;

  const height = Math.abs(yBottom - yTop);
  if (height < 0.5) return null;

  const fill = isUp
    ? (upFill ?? tokens.colors.series.green)
    : (downFill ?? tokens.colors.series.red);

  return (
    <rect
      x={x}
      y={Math.min(yTop, yBottom)}
      width={width}
      height={height}
      fill={fill}
      fillOpacity={fillOpacity}
      stroke={fill}
      strokeWidth={strokeWidth}
      strokeOpacity={0.8}
      pointerEvents="none"
    />
  );
}
