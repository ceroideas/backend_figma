import React, { useRef } from 'react';
import type { CSSProperties } from 'react';
import { TooltipWithBounds } from '@visx/tooltip';
import type { TooltipMode } from '../../hooks/useChartTooltip';

export interface ChartTooltipProps<T> {
  tooltipOpen: boolean;
  tooltipData: T | undefined;
  tooltipLeft?: number;
  tooltipTop?: number;
  tooltipStyle: CSSProperties;
  /** 'follow' (default): tracks cursor. 'fixed': stays in top-right corner. */
  mode?: TooltipMode;
  children: (data: T) => React.ReactNode;
}

export function ChartTooltip<T>({
  tooltipOpen,
  tooltipData,
  tooltipLeft,
  tooltipTop,
  tooltipStyle,
  mode = 'follow',
  children,
}: ChartTooltipProps<T>) {
  const lastData = useRef<{ data: T; left: number; top: number } | null>(null);

  if (tooltipOpen && tooltipData !== undefined) {
    lastData.current = {
      data: tooltipData,
      left: tooltipLeft ?? 0,
      top: tooltipTop ?? 0,
    };
  }

  // Nothing to show and never had data
  if (!lastData.current) return null;

  const isVisible = tooltipOpen && tooltipData !== undefined;
  const { data, left, top } = isVisible
    ? { data: tooltipData as T, left: tooltipLeft ?? 0, top: tooltipTop ?? 0 }
    : lastData.current;

  if (mode === 'fixed') {
    return (
      <div
        style={{
          ...tooltipStyle,
          position: 'absolute',
          top: 6,
          right: 6,
          left: 'auto',
          transform: 'none',
          opacity: isVisible ? 1 : 0,
          pointerEvents: 'none',
          maxWidth: 220,
          willChange: 'opacity',
          transition: 'opacity 150ms ease-out',
        }}
      >
        {children(data)}
      </div>
    );
  }

  return (
    <TooltipWithBounds
      left={left}
      top={top}
      style={{
        ...tooltipStyle,
        opacity: isVisible ? 1 : 0,
        pointerEvents: 'none',
      }}
    >
      {children(data)}
    </TooltipWithBounds>
  );
}
