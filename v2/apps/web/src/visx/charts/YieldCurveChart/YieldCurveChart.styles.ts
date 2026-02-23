import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createYieldCurveStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { ...chartTheme.margin, left: 44, right: 24, top: 28, bottom: 44 },
    curves: {
      'Current': {
        color: tokens.colors.series.blue,
        strokeWidth: 2.5,
        label: 'Current',
      },
      '1 Year Ago': {
        color: tokens.colors.series.teal,
        strokeWidth: 2,
        label: '1 Year Ago',
      },
      'Inverted (2006)': {
        color: tokens.colors.series.red,
        strokeWidth: 2,
        label: 'Inverted (2006)',
      },
    },
    dot: {
      radius: 3,
      opacity: 0.9,
    },
    label: {
      color: tokens.colors.textPrimary,
      mutedColor: tokens.colors.textMuted,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
  } as const;
}

export const yieldCurveStyles = createYieldCurveStyles();
