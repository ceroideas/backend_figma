import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

export interface DataLabelProps {
  x: number;
  y: number;
  /** Pre-formatted display string */
  value: string;
  anchor?: 'start' | 'middle' | 'end';
  /** Pixel distance from (x, y) in the given direction. Default: 6 */
  offset?: number;
  /** Offset direction. Default: 'up' */
  direction?: 'up' | 'down' | 'left' | 'right';
  fontSize?: number;
  fill?: string;
  fontWeight?: number;
  /** Conditional rendering toggle. Default: true */
  show?: boolean;
}

export function DataLabel({
  x,
  y,
  value,
  anchor = 'middle',
  offset = 6,
  direction = 'up',
  fontSize = 11,
  fill,
  fontWeight = 500,
  show = true,
}: DataLabelProps) {
  const { tokens } = useTheme();
  if (!show) return null;

  const dx = direction === 'right' ? offset : direction === 'left' ? -offset : 0;
  const dy = direction === 'up' ? -offset : direction === 'down' ? offset : 0;

  return (
    <text
      x={x + dx}
      y={y + dy}
      textAnchor={anchor}
      fill={fill ?? tokens.colors.textSecondary}
      fontSize={fontSize}
      fontFamily={tokens.fonts.ui}
      fontWeight={fontWeight}
      dy={direction === 'left' || direction === 'right' ? '0.35em' : undefined}
      pointerEvents="none"
    >
      {value}
    </text>
  );
}
