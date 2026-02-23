import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCalibrationPlotStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    line: { strokeWidth: 2 },
    dot: { strokeWidth: 1.5, stroke: tokens.colors.surface, minR: 4, maxR: 12 },
    diagonalLine: { stroke: tokens.colors.textMuted, strokeWidth: 1.5, strokeDasharray: '6,4' },
    seriesColors: [tokens.colors.series.blue, tokens.colors.series.red, tokens.colors.series.teal] as readonly string[],
    fillOpacity: 0.8,
  } as const;
}

export const calibrationPlotStyles = createCalibrationPlotStyles();
