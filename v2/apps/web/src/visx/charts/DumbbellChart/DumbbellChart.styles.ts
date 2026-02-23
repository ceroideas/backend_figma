import { tokens as defaultTokens } from '@core/theme/tokens';
import type { ThemeTokens, ChartThemeConfig } from '@core/theme/themeTypes';
import { chartTheme as defaultChartTheme } from '@core/theme/chartTheme';

export function createDumbbellStyles(tokens: ThemeTokens = defaultTokens, chartTheme: ChartThemeConfig = defaultChartTheme) {
  return {
  ...chartTheme,
  dumbbell: {
    beforeColor: tokens.colors.series.cyan,
    afterColor: tokens.colors.series.blue,
    lineColor: tokens.colors.border,
    dotRadius: 5,
    lineWidth: 2,
  },
} as const;
}

export const dumbbellStyles = createDumbbellStyles();
