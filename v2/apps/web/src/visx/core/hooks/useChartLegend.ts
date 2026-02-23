import { useMemo } from 'react';
import { LEGEND_WIDTH } from '../components/legend/InteractiveLegend';

export type LegendPosition = 'top' | 'bottom' | 'left' | 'right';

const LEGEND_HEIGHT = 36;

export interface UseChartLegendOptions {
  width: number;
  height: number;
  position?: LegendPosition;
  overlay?: boolean;
}

export interface ChartLegendLayout {
  /** Dimensions available for the chart SVG */
  chartWidth: number;
  chartHeight: number;
  /** Wrapper flex direction */
  flexDirection: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  /** Whether legend renders before or after chart in DOM */
  legendFirst: boolean;
}

export function useChartLegend({
  width,
  height,
  position = 'right',
  overlay = false,
}: UseChartLegendOptions): ChartLegendLayout {
  return useMemo(() => {
    if (overlay) {
      return {
        chartWidth: width,
        chartHeight: height,
        flexDirection: 'row' as const,
        legendFirst: false,
      };
    }

    switch (position) {
      case 'right':
        return {
          chartWidth: Math.max(0, width - LEGEND_WIDTH),
          chartHeight: height,
          flexDirection: 'row' as const,
          legendFirst: false,
        };
      case 'left':
        return {
          chartWidth: Math.max(0, width - LEGEND_WIDTH),
          chartHeight: height,
          flexDirection: 'row-reverse' as const,
          legendFirst: true,
        };
      case 'top':
        return {
          chartWidth: width,
          chartHeight: Math.max(0, height - LEGEND_HEIGHT),
          flexDirection: 'column-reverse' as const,
          legendFirst: true,
        };
      case 'bottom':
        return {
          chartWidth: width,
          chartHeight: Math.max(0, height - LEGEND_HEIGHT),
          flexDirection: 'column' as const,
          legendFirst: false,
        };
    }
  }, [width, height, position, overlay]);
}
