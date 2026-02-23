import { tokens as defaultTokens, withAlpha } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createConfidenceBandStyles(
  tokens: ThemeTokens = defaultTokens,
  chartTheme: ChartThemeConfig = defaultChartTheme,
) {
  return {
    ...chartTheme,
    dot: {
      fill: tokens.colors.series.blue,
      radius: 4,
      opacity: 0.7,
      stroke: tokens.colors.surface,
      strokeWidth: 1.5,
    },
    line: {
      stroke: tokens.colors.series.blue,
      strokeWidth: 2,
    },
    ciBand: {
      fill: withAlpha(tokens.colors.series.blue, 0.25),
    },
    piBand: {
      fill: withAlpha(tokens.colors.series.blue, 0.10),
    },
    crosshair: {
      stroke: tokens.colors.textMuted,
      strokeWidth: 1,
      strokeDasharray: '4,3',
    },
  } as const;
}

export const confidenceBandStyles = createConfidenceBandStyles();
