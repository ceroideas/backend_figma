import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createEfficientFrontierStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
    ...chartTheme,
    margin: { ...chartTheme.margin, left: 52, right: 24, top: 28, bottom: 44 },
    dot: {
      color: tokens.colors.series.cyan,
      frontierColor: tokens.colors.series.blue,
      tangencyColor: tokens.colors.series.amber,
      radius: 4,
      frontierRadius: 5,
      tangencyRadius: 8,
      opacity: 0.7,
      frontierOpacity: 0.9,
    },
    frontier: {
      stroke: tokens.colors.series.blue,
      strokeWidth: 2.5,
      strokeDasharray: '',
    },
    cml: {
      stroke: tokens.colors.series.red,
      strokeWidth: 1.5,
      strokeDasharray: '6,4',
    },
    label: {
      color: tokens.colors.textPrimary,
      mutedColor: tokens.colors.textMuted,
      fontSize: 11,
      fontFamily: tokens.fonts.ui,
    },
  } as const;
}

export const efficientFrontierStyles = createEfficientFrontierStyles();
