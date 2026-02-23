import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createMaturityModelStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    current: {
      stroke: tokens.colors.series.blue,
      fill: tokens.colors.series.blue,
      fillOpacity: 0.15,
      strokeWidth: 2,
    },
    target: {
      stroke: tokens.colors.series.teal,
      fill: 'none',
      strokeWidth: 2,
      strokeDasharray: '6 3',
    },
    ring: {
      stroke: tokens.colors.borderLight,
      strokeOpacity: 0.5,
      fill: 'none',
    },
    axisLine: {
      stroke: tokens.colors.borderLight,
      strokeOpacity: 0.4,
    },
    axisLabel: {
      fill: tokens.colors.textSecondary,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      fontWeight: 500,
    },
    scoreLabel: {
      fill: tokens.colors.textPrimary,
      fontSize: 9,
      fontFamily: tokens.fonts.ui,
      fontWeight: 700,
    },
    ringLabel: {
      fill: tokens.colors.textMuted,
      fontSize: 8,
      fontFamily: tokens.fonts.ui,
      fontWeight: 400,
    },
    legend: {
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
      labelColor: tokens.colors.textSecondary,
    },
    dot: {
      currentFill: tokens.colors.series.blue,
      targetFill: tokens.colors.series.teal,
      r: 4,
      strokeWidth: 1.5,
    },
  } as const;
}

export const maturityModelStyles = createMaturityModelStyles();
