import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createLBOReturnsStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { top: 32, right: 20, bottom: 48, left: 56 },
    bar: {
      totalColor: tokens.colors.series.blue,
      positiveColor: tokens.colors.series.emerald,
      negativeColor: tokens.colors.series.red,
      borderRadius: 0,
      opacity: 0.9,
    },
    connector: {
      stroke: tokens.colors.border,
      strokeDasharray: '3,3',
      strokeWidth: 1,
    },
    label: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      valueColor: tokens.colors.textPrimary,
      labelColor: tokens.colors.textSecondary,
    },
    annotation: {
      fontSize: 12,
      fontFamily: tokens.fonts.ui,
      color: tokens.colors.textSecondary,
      boldColor: tokens.colors.textPrimary,
    },
  } as const;
}

export const lboReturnsStyles = createLBOReturnsStyles();
