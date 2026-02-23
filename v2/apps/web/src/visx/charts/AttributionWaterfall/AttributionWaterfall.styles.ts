import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createAttributionWaterfallStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    positiveBar: { fill: tokens.colors.series.green },
    negativeBar: { fill: tokens.colors.series.red },
    totalBar: { fill: tokens.colors.series.blue },
    connector: { stroke: tokens.colors.textMuted, strokeWidth: 1, strokeDasharray: '2,2' },
    label: { fontSize: 11, fill: tokens.colors.textPrimary, fontFamily: tokens.fonts.ui },
    barRadius: 0,
    barOpacity: 0.9,
    series: {
      positive: { color: tokens.colors.series.green, label: 'Positive' },
      negative: { color: tokens.colors.series.red, label: 'Negative' },
      total: { color: tokens.colors.series.blue, label: 'Total' },
    },
  } as const;
}

export const attributionWaterfallStyles = createAttributionWaterfallStyles();
