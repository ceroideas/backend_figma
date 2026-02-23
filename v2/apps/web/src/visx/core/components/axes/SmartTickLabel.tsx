import React from 'react';
import { Text } from '@visx/text';
import { truncateLabel } from './axisLabelUtils';
import type { FontStyle } from './axisLabelUtils';

export interface SmartTickLabelProps {
  /** The formatted tick value text */
  formattedValue: string;
  /** X position of the tick */
  x: number;
  /** Y position of the tick */
  y: number;
  /** Maximum width in pixels this label may occupy */
  maxWidth: number;
  /** Font styling for measurement & rendering */
  font: FontStyle;
  /** Fill color */
  fill: string;
  /** Text anchor */
  textAnchor: 'start' | 'middle' | 'end';
  /** dx offset */
  dx?: string;
  /** dy offset */
  dy?: string;
  /** Called when user hovers a truncated label */
  onShowTooltip?: (fullText: string, x: number, y: number) => void;
  /** Called when user leaves a truncated label */
  onHideTooltip?: () => void;
}

function SmartTickLabelInner({
  formattedValue,
  x,
  y,
  maxWidth,
  font,
  fill,
  textAnchor,
  dx,
  dy,
  onShowTooltip,
  onHideTooltip,
}: SmartTickLabelProps) {
  const { text: displayText, isTruncated } = truncateLabel(formattedValue, maxWidth, font);

  // Only attach mouse handlers to truncated labels.
  // Non-truncated labels use pointerEvents:none so they don't
  // steal events from bars/points beneath them.
  const handleMouseEnter = isTruncated && onShowTooltip
    ? (e: React.MouseEvent<SVGTextElement>) => {
        const svgEl = e.currentTarget.closest('svg');
        if (!svgEl) return;
        const svgRect = svgEl.getBoundingClientRect();
        const elRect = e.currentTarget.getBoundingClientRect();
        onShowTooltip(
          formattedValue,
          elRect.left + elRect.width / 2 - svgRect.left,
          elRect.top - svgRect.top,
        );
      }
    : undefined;

  const handleMouseLeave = isTruncated && onHideTooltip ? onHideTooltip : undefined;

  return (
    <Text
      x={x}
      y={y}
      fill={fill}
      fontSize={font.fontSize}
      fontFamily={font.fontFamily}
      textAnchor={textAnchor}
      dx={dx}
      dy={dy}
      style={{
        // Help cursor signals "more info available" on truncated labels
        // Non-truncated labels don't intercept pointer events
        cursor: isTruncated ? 'help' : undefined,
        pointerEvents: isTruncated ? 'auto' : 'none',
        // Tabular nums prevents layout shift when numeric labels change
        fontVariantNumeric: 'tabular-nums',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {displayText}
    </Text>
  );
}

export const SmartTickLabel = React.memo(SmartTickLabelInner);
