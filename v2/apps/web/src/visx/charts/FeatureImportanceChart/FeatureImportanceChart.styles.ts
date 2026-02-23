import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createFeatureImportanceStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 24, right: 60, bottom: 40, left: 130 },
    positiveBar: { fill: tokens.colors.series.blue },
    negativeBar: { fill: tokens.colors.series.red },
    errorBar: { stroke: tokens.colors.textSecondary, strokeWidth: 1.5, capWidth: 6 },
    baseline: { stroke: tokens.colors.textMuted, strokeWidth: 1 },
    label: { fontSize: 10, fill: tokens.colors.textSecondary, fontFamily: tokens.fonts.ui },
    barRadius: 0,
    barHeight: 0.7,
    series: {
      positive: { label: 'Positive', color: tokens.colors.series.blue },
      negative: { label: 'Negative', color: tokens.colors.series.red },
    },
  } as const;
}

export const featureImportanceStyles = createFeatureImportanceStyles();
