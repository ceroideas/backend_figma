import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createPointFigureStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  xColor: tokens.colors.series.blue,
  oColor: tokens.colors.series.red,
  symbol: {
    fontSize: 14,
    fontFamily: tokens.fonts.ui,
    fontWeight: 700,
    strokeWidth: 1.5,
  },
  grid: {
    ...chartTheme.grid,
    stroke: tokens.colors.borderLight,
    strokeOpacity: 1,
    strokeDasharray: '',
  },
} as const;
}

export const pointFigureStyles = createPointFigureStyles();
