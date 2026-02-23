import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createControlStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  lineColor: tokens.colors.series.blue,
  lineWidth: 2,
  dotRadius: 4,
  dotFill: tokens.colors.series.blue,
  outOfControlFill: tokens.colors.negative,
  outOfControlRadius: 5,
  limitLine: {
    stroke: tokens.colors.negative,
    strokeWidth: 1.5,
    strokeDasharray: '6 3',
  },
  meanLine: {
    stroke: tokens.colors.series.emerald,
    strokeWidth: 1.5,
    strokeDasharray: '4 4',
  },
  labelFontSize: 10,
  labelFontFamily: tokens.fonts.ui,
  labelColor: tokens.colors.textMuted,
  } as const;
}

export const controlStyles = createControlStyles();

