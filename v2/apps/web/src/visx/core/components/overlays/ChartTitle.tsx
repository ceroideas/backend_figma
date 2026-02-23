import React from 'react';
import { useTheme } from '../../theme/ThemeContext';

export interface ChartTitleProps {
  /** Primary title text */
  title: string;
  /** Optional subtitle displayed below the title */
  subtitle?: string;
  /** X position of the title (default: 0) */
  x?: number;
  /** Y position of the title (default: 0) */
  y?: number;
  /** Text alignment. Default: 'start' */
  anchor?: 'start' | 'middle' | 'end';
  /** Title font size. Default: 14 */
  titleFontSize?: number;
  /** Subtitle font size. Default: 11 */
  subtitleFontSize?: number;
  /** Gap between title and subtitle. Default: 16 */
  subtitleOffset?: number;
  /** Override title color */
  titleFill?: string;
  /** Override subtitle color */
  subtitleFill?: string;
  /** Conditional rendering toggle. Default: true */
  show?: boolean;
}

export function ChartTitle({
  title,
  subtitle,
  x = 0,
  y = 0,
  anchor = 'start',
  titleFontSize = 14,
  subtitleFontSize = 11,
  subtitleOffset = 16,
  titleFill,
  subtitleFill,
  show = true,
}: ChartTitleProps) {
  const { tokens } = useTheme();
  if (!show || !title) return null;

  return (
    <g pointerEvents="none">
      <text
        x={x}
        y={y}
        textAnchor={anchor}
        fontSize={titleFontSize}
        fontFamily={tokens.fonts.ui}
        fontWeight={600}
        fill={titleFill ?? tokens.colors.textPrimary}
      >
        {title}
      </text>
      {subtitle && (
        <text
          x={x}
          y={y + subtitleOffset}
          textAnchor={anchor}
          fontSize={subtitleFontSize}
          fontFamily={tokens.fonts.ui}
          fontWeight={400}
          fill={subtitleFill ?? tokens.colors.textMuted}
        >
          {subtitle}
        </text>
      )}
    </g>
  );
}
