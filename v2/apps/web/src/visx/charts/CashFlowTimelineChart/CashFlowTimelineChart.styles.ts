import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createCashFlowTimelineStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  margin: { top: 32, right: 20, bottom: 44, left: 56 },
  bar: {
    positiveColor: tokens.colors.series.emerald,
    negativeColor: tokens.colors.series.red,
    barRadius: 0,
    barOpacity: 0.85,
  },
  zeroLine: {
    stroke: tokens.colors.textMuted,
    strokeWidth: 1,
  },
  breakevenLine: {
    stroke: tokens.colors.series.amber,
    strokeDasharray: '5,4',
    strokeWidth: 1,
  },
  npvAnnotation: {
    fill: tokens.colors.textPrimary,
    fontSize: 12,
    fontFamily: tokens.fonts.ui,
    fontWeight: 600,
  },
  npvSubtext: {
    fill: tokens.colors.textMuted,
    fontSize: 10,
    fontFamily: tokens.fonts.ui,
    fontWeight: 400,
  },
  valueLabel: {
    fill: tokens.colors.textSecondary,
    fontSize: 9,
    fontFamily: tokens.fonts.ui,
    fontWeight: 500,
  },
  } as const;
}

export const cashFlowTimelineStyles = createCashFlowTimelineStyles();
