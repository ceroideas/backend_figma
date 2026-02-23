import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createLossCurveStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    trainLine: { stroke: tokens.colors.series.blue, strokeWidth: 2.5 },
    valLine: { stroke: tokens.colors.series.red, strokeWidth: 2, strokeDasharray: '6,3' },
    gapFill: { fill: tokens.colors.series.red, fillOpacity: 0.06 },
    earlyStopLine: { stroke: tokens.colors.series.amber, strokeWidth: 1.5, strokeDasharray: '4,3' },
    dot: { r: 0 },
    series: {
      train: { label: 'Training', color: tokens.colors.series.blue },
      validation: { label: 'Validation', color: tokens.colors.series.red },
    },
  } as const;
}

export const lossCurveStyles = createLossCurveStyles();
